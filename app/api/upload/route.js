import { NextResponse } from 'next/server';
import vectorStore from '@/lib/vector-store';
import { processPDF, processTextFile, splitTextIntoChunks, cleanText } from '@/lib/document-processor';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Get file buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let extractedText = '';
    let numPages = 1;

    // Process based on file type
    if (file.type === 'application/pdf') {
      const pdfData = await processPDF(buffer);
      extractedText = pdfData.text;
      numPages = pdfData.numPages;
    } else if (file.type === 'text/plain') {
      extractedText = buffer.toString('utf-8');
      const textData = processTextFile(extractedText);
      numPages = textData.numPages;
    } else {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload PDF or TXT files.' },
        { status: 400 }
      );
    }

    // Clean the text
    const cleanedText = cleanText(extractedText);

    // Split into chunks
    const chunks = splitTextIntoChunks(cleanedText, 1000, 200);

    console.log(`📄 Processing: ${file.name}`);
    console.log(`📊 Generated ${chunks.length} chunks`);

    // Add each chunk to vector store
    const documentIds = [];
    for (let i = 0; i < chunks.length; i++) {
      const id = await vectorStore.addDocument(chunks[i], {
        fileName: file.name,
        fileType: file.type,
        chunkIndex: i,
        totalChunks: chunks.length
      });
      documentIds.push(id);
    }

    return NextResponse.json({
      success: true,
      message: 'Document processed successfully',
      fileName: file.name,
      numPages,
      chunksCreated: chunks.length,
      documentIds
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process document', details: error.message },
      { status: 500 }
    );
  }
}

// Get document stats
export async function GET() {
  return NextResponse.json({
    totalDocuments: vectorStore.getCount(),
    documents: vectorStore.getAllDocuments().map(doc => ({
      id: doc.id,
      preview: doc.text.substring(0, 100) + '...',
      metadata: doc.metadata,
      timestamp: doc.timestamp
    }))
  });
}
// Delete all documents
export async function DELETE() {
  try {
    vectorStore.clear();
    return NextResponse.json({
      success: true,
      message: 'All documents cleared'
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Failed to clear documents' },
      { status: 500 }
    );
  }
}