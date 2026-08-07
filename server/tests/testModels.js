import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config/index.js';

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

const modelsToTest = [
  'gemini-flash-latest',
  'gemini-1.5-flash',
  'gemini-2.0-flash'
];

const testModels = async () => {
  for (const modelName of modelsToTest) {
    try {
      console.log(`Testing model: ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Say hello in 3 words');
      console.log(`✅ Success for ${modelName}:`, result.response.text().trim());
      // If we find a working one, we can stop or list them all
    } catch (error) {
      console.log(`❌ Failed for ${modelName}:`, error.message);
    }
  }
};

testModels();
