const { parse } = require('csv-parse/sync');
const fs = require('fs');
const crypto = require('crypto');
require('dotenv').config();
const dbprocessor = require('./dbprocessor');

const Anthropic = require('@anthropic-ai/sdk');
const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

const ACCOUNTS = require('./accounts.json');
const EXPENSE_CATEGORIES = require('./categories_exp.json');
const INCOME_CATEGORIES = require('./categories_inc.json');
const DEFAULT_CATEGORY = {
    "category": "",
    "subcategory": "",
    "manual": true
}

const BATCH_SIZE = 10; // Number of items per batch

const incomes = [];
const expenses = [];

// Ensure database tables exist
async function ensureTablesExist() {
    const createExpensesTable = `
        CREATE TABLE IF NOT EXISTS expenses (
            id VARCHAR(16) PRIMARY KEY,
            date VARCHAR(50),
            info TEXT,
            amount DECIMAL(10,2),
            accountKey VARCHAR(50),
            cardnum VARCHAR(50),
            category VARCHAR(100),
            subcategory VARCHAR(100),
            manual BOOLEAN
        )`;
    
    const createIncomesTable = `
        CREATE TABLE IF NOT EXISTS incomes (
            id VARCHAR(16) PRIMARY KEY,
            date VARCHAR(50),
            info TEXT,
            amount DECIMAL(10,2),
            accountKey VARCHAR(50),
            cardnum VARCHAR(50),
            category VARCHAR(100),
            subcategory VARCHAR(100),
            manual BOOLEAN
        )`;
    
    try {
        await dbprocessor(createExpensesTable);
        await dbprocessor(createIncomesTable);
        console.log("Database tables verified");
    } catch (error) {
        console.error("Error creating database tables:", error);
        throw error;
    }
}

async function run(data) {
    if (!Array.isArray(data)) data = [data];
    
    // Ensure database tables exist before processing
    await ensureTablesExist();
    
    for (const { file, accountKey } of data) {
        if (!file) throw `Input file missing.`;
        if (!accountKey) throw `Account key missing.`;

        await processCSV(file, ACCOUNTS[accountKey]);
    }
}

function processCSV(file, account) {
    let { headers } = account;

    if (headers.constructor.name === 'Object') {
        headers = (firstRow) => firstRow.map(col => headers[col]);
    }

    const options = {
        columns: headers,
        skip_empty_lines: true,
        relax_quotes: true,
        
    }

    try {
        const items = parse(file, options);

        return processItems(items, account);
    }
    catch(e) {
        console.log(e);
        throw e;
    }
}

async function processItems(items, account) {
    const expenseItems = [];
    const incomeItems = [];
    const ambiguousItems = [];
    
    items.forEach(item => {
        try {
            item.id = generateId(item);
            item.amount = Math.abs(parseFloat(item.out) || parseFloat(item.in))
            item.accountKey = account.key;
    
            if (Math.abs(parseFloat(item.out) || 0) === 0 && Math.abs(parseFloat(item.in) || 0) > 0)
                incomeItems.push(item);
            else if (Math.abs(parseFloat(item.in) || 0) === 0 && Math.abs(parseFloat(item.out) || 0) > 0)
                expenseItems.push(item);
            else {
                console.warn(`Skipping ambiguous item: ${JSON.stringify(item)}`);
                ambiguousItems.push(item);
            }
        } catch (e) {
            console.error(`Error processing item ${JSON.stringify(item)}: ${e}`);
        }
    });
    
    // Process both expenses and incomes inval batches
    await Promise.allSettled([
        processItemsInBatches(expenseItems, EXPENSE_CATEGORIES, 'expenses'), 
        processItemsInBatches(incomeItems, INCOME_CATEGORIES, 'incomes')
    ]).then(results => {
        console.log(results);
    });

    console.log(`Processed ${expenseItems.length} expenses and ${incomeItems.length} incomes`);
}

function generateId(item) {
    return crypto.createHash("shake256", { outputLength: 8 })
        .update(JSON.stringify(item))
        .digest("hex");
}

async function processItemsInBatches(items, categories, tableName) {
    for (let i = 0; i < items.length; i += BATCH_SIZE) {
        const batch = items.slice(i, i + BATCH_SIZE);
        await categorizeAndSaveBatch(batch, categories, tableName);
        console.log(`Processed batch ${Math.floor(i/BATCH_SIZE) + 1} of ${Math.ceil(items.length/BATCH_SIZE)} for ${tableName}`);
    }
}

async function categorizeAndSaveBatch(batch, categories, tableName) {
    const descriptions = batch.map(item => item.info);
    const categoryResults = await fetchCategories(descriptions, categories);
    
    for (let index = 0; index < batch.length; index++) {
        const item = batch[index];
        const category = categoryResults[index] || DEFAULT_CATEGORY;
        const fullItem = { ...item, ...category };

        // Save to array for backward compatibility
        if (tableName === 'expenses') {
            expenses.push(fullItem);
        } else {
            incomes.push(fullItem);
        }
        
        // Save to database
        await saveItemToDatabase(fullItem, tableName);
    }
}

async function saveItemToDatabase(item, tableName) {
    try {
        const query = `
            INSERT INTO ${tableName} (
                id, date, info, amount, accountKey, cardnum, 
                category, subcategory, manual
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                id = VALUES(id),
                date = VALUES(date),
                info = VALUES(info),
                amount = VALUES(amount),
                accountKey = VALUES(accountKey),
                cardnum = VALUES(cardnum),
                category = VALUES(category),
                subcategory = VALUES(subcategory),
                manual = VALUES(manual)
        `;
        
        const params = [
            item.id,
            item.date,
            item.info,
            item.amount,
            item.accountKey,
            item.cardnum || null,
            item.category,
            item.subcategory,
            item.manual ? 1 : 0
        ];
        
        await dbprocessor({
            query: query,
            params: params
        });
        
    } catch (error) {
        console.error(`Error saving item to database: ${error.message}`, item);
        throw error;
    }
}

async function fetchCategories(descriptions, categories) {
    console.log(`Categorizing ${descriptions.length} items`);
    const categoryList = buildCategoryList(categories);
    const prompt = createSystemPrompt(categoryList);
    
    try {
        const response = await anthropic.messages.create({
            model: 'claude-3-opus-20240229',
            max_tokens: 1000,
            messages: [
                { role: 'user', content: `${prompt}\n\nDescriptions:\n${JSON.stringify(descriptions)}` }
            ]
        });
        
        if (typeof response?.content[0]?.text === 'string') {
            const result = JSON.parse(response.content[0].text);
            if (Array.isArray(result) && result.length === descriptions.length) {
                return result;
            }
        }
        console.error("Invalid response format from Anthropic");
        return descriptions.map(() => ({ ...DEFAULT_CATEGORY }));
    } catch (error) {
        console.error(`Categorization error: ${error}`);
        return descriptions.map(() => ({ ...DEFAULT_CATEGORY }));
    }
}

function buildCategoryList(categories) {
    const categoryList = [];
    Object.entries(categories).forEach(([category, subcategories]) => {
        Object.entries(subcategories).forEach(([subcategory, examples]) => {
            categoryList.push({ category, subcategory, examples });
        });
    });
    return categoryList;
}

function createSystemPrompt(categoryList) {
    const categoryText = JSON.stringify(categoryList, null, 2);
    return `
You are a financial transaction categorizer. 
Given a list of transaction descriptions, categorize each one using this schema:
${categoryText}

Notes:
- "examples" are illustrative, not exhaustive. Many other transactions may fit a subcategory.
- For each transaction:
  1. Pick the best category and subcategory.
  2. Set "manual" to false if confident amount the match.
  3. If unsure or no clear fit, use empty category/subcategory and set "manual" to true.

Return a JSON array where each object matches an input transaction:
{
  "category": "category_name_or_empty_if_uncertain",
  "subcategory": "subcategory_name_or_empty_if_uncertain",
  "manual": true_if_uncertain_otherwise_false
}`;
}

// Export the functions
module.exports = {
    run,
    processCSV,
    ensureTablesExist,
    expenses,
    incomes
};

// const file = fs.readFileSync('./test.csv','utf-8');
// processCSV(file, ACCOUNTS['zx_credit']).then(console.log);