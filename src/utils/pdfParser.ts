export async function extractTextFromPdf(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        if (!arrayBuffer) {
          throw new Error('Failed to read file contents.');
        }

        const typedarray = new Uint8Array(arrayBuffer);
        
        // Retrieve PDF.js from window object (loaded via CDN)
        const pdfjsLib = (window as any).pdfjsLib;
        if (!pdfjsLib) {
          throw new Error('PDF.js library is not loaded. Please refresh the page.');
        }

        // Set worker source URL using the CDN worker matching the core library version
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';

        // Load document
        const loadingTask = pdfjsLib.getDocument({ data: typedarray });
        const pdf = await loadingTask.promise;
        
        let fullText = '';

        // Loop through all pages to extract text content
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          
          let lastY: number | null = null;
          let pageText = '';
          
          for (const item of textContent.items as any[]) {
            // item.transform contains coordinates [scaleX, skewY, skewX, scaleY, translateX, translateY]
            // We can check item.transform[5] (translateY) to detect lines or spaces.
            if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
              pageText += '\n';
            } else if (pageText.length > 0 && !pageText.endsWith(' ') && !item.str.startsWith(' ')) {
              pageText += ' ';
            }
            pageText += item.str;
            lastY = item.transform[5];
          }
          
          fullText += pageText + '\n\n';
        }

        resolve(fullText);
      } catch (err) {
        console.error('Error parsing PDF:', err);
        reject(new Error('Failed to parse PDF contents. Please ensure it is a valid text PDF.'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('File reading error.'));
    };
    
    reader.readAsArrayBuffer(file);
  });
}
