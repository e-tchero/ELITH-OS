import { desktopCapturer } from 'electron';
import Tesseract from 'tesseract.js';

export async function captureScreen(): Promise<string> {
  // Capture the primary screen
  const sources = await desktopCapturer.getSources({ 
    types: ['screen'], 
    thumbnailSize: { width: 1920, height: 1080 } 
  });

  const primarySource = sources[0];
  if (!primarySource) {
    throw new Error('No screen source found');
  }

  // Return as Data URL for easy display in frontend
  return primarySource.thumbnail.toDataURL();
}

export async function recognizeText(imageDataUrl: string): Promise<string> {
  // Tesseract.js can handle Data URLs directly
  try {
    const { data: { text } } = await Tesseract.recognize(imageDataUrl, 'eng', {
      logger: m => console.log(m)
    });
    return text;
  } catch (error) {
    console.error('OCR Error:', error);
    throw error;
  }
}
