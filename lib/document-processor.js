// Split text into chunks
export function splitTextIntoChunks(text, chunkSize = 1000, overlap = 200) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = start + chunkSize;
    const chunk = text.slice(start, end);
    
    if (chunk.trim().length > 0) {
      chunks.push(chunk.trim());
    }

    start = end - overlap;
  }

  return chunks;
}

// Process PDF file with dynamic import
export async function processPDF(fileBuffer) {
  try {
    // Dynamic import to handle ESM issues
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(fileBuffer);
    
    return {
      text: data.text,
      numPages: data.numpages,
      info: data.info
    };
  } catch (error) {
    console.error('Error processing PDF:', error);
    throw new Error('Failed to process PDF');
  }
}

// Process text file
export function processTextFile(text) {
  return {
    text: text,
    numPages: 1
  };
}

// Clean and normalize text
export function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();
}