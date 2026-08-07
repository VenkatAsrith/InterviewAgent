import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config/index.js';

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

const listModels = async () => {
  try {
    console.log('Fetching model list...');
    // GoogleGenerativeAI SDK does not always support listModels easily in browser/node directly without administrative key, 
    // but let's try calling it or making a standard curl request.
    const models = await genAI.listModels();
    console.log('Models:', models);
  } catch (error) {
    console.error('Failed to list models:', error.message);
  }
};

listModels();
