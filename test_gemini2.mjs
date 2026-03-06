import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

const genAI = new GoogleGenerativeAI('AIzaSyD3s6upMAr-OMLb3RPOpbxw84Xobgpyxy0');

async function testGemini() {
    const results = {};
    const modelsToTest = ['gemini-2.0-flash-lite', 'gemini-flash-latest', 'gemini-pro-latest'];

    for (const modelName of modelsToTest) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent('Responda apenas com JSON: {"msg":"oi"}');
            const text = result.response.text();
            results[modelName] = { success: true, text };
        } catch (error) {
            results[modelName] = {
                success: false,
                message: error.message,
                status: error.status
            };
        }
    }
    fs.writeFileSync('test_results2.json', JSON.stringify(results, null, 2));
}

testGemini();
