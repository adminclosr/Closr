import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent('Diga apenas "API Funcional".');
        const text = result.response.text();
        fs.writeFileSync('result_success.txt', text);
    } catch (error) {
        fs.writeFileSync('result_error.txt', error.stack || error.message || String(error));
    }
}
test();
