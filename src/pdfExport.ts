import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export async function exportPagesToPdf(pageElements: HTMLElement[], title: string) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  for (let i = 0; i < pageElements.length; i++) {
    const canvas = await html2canvas(pageElements[i], { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
    const imgData = canvas.toDataURL('image/jpeg', 0.92)
    if (i > 0) pdf.addPage()
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297)
  }

  pdf.save(`${title || 'report'}.pdf`)
}
