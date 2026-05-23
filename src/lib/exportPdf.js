import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export async function exportToPdf(elementId, filename) {
  const el = document.getElementById(elementId)
  if (!el) return

  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })

  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' })

  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const ratio = canvas.width / canvas.height
  const imgWidth = pageWidth
  const imgHeight = pageWidth / ratio

  let y = 0
  let heightLeft = imgHeight

  pdf.addImage(imgData, 'PNG', 0, y, imgWidth, imgHeight)
  heightLeft -= pageHeight

  while (heightLeft > 0) {
    y -= pageHeight
    pdf.addPage()
    pdf.addImage(imgData, 'PNG', 0, y, imgWidth, imgHeight)
    heightLeft -= pageHeight
  }

  pdf.save(filename)
}
