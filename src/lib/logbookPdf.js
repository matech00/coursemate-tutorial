const PAGE_W = 595;
const PAGE_H = 842;
const LOGO_PATH = "/noun-logo.png";
const cap = value => (value || "").toString().toUpperCase();
async function loadLogo() { try { var resp = await fetch(LOGO_PATH); if (!resp.ok) throw new Error('HTTP ' + resp.status); return await resp.arrayBuffer(); } catch (e) { return null; } }
async function drawLogo(pdfDoc, page, logoBytes, yTop, targetWidth) {
    if (!logoBytes) return;
    var img = null;
    var bytes = new Uint8Array(logoBytes);
    var isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47;
    var isJpg = bytes[0] === 0xFF && bytes[1] === 0xD8;
    try {
        if (isPng) img = await pdfDoc.embedPng(logoBytes);
        else if (isJpg) img = await pdfDoc.embedJpg(logoBytes);
        else { try { img = await pdfDoc.embedPng(logoBytes); } catch (e) { img = await pdfDoc.embedJpg(logoBytes); } }
        var aspect = img.height / img.width;
        var w = targetWidth; var h = w * aspect;
        var x = (PAGE_W - w) / 2;
        page.drawImage(img, { x: x, y: yTop - h, width: w, height: h });
    } catch (e) {}
}
function drawCentered(page, text, y, size, font, color) { var w = font.widthOfTextAtSize(text, size); page.drawText(text, { x: (PAGE_W - w) / 2, y: y, size: size, font: font, color: color }); }

async function generateOrderPDF(order) {
    var pdfDoc = await PDFLib.PDFDocument.create();
    var logoBytes = await loadLogo();
    var entries = Array.isArray(order.logbook_codes) && order.logbook_codes.length
        ? order.logbook_codes
        : [{ code: order.logbook_code || '', logbookName: order.logbook_name || '' }];
    for (var entry of entries) {
        var code = String(entry.code || '').toUpperCase().replace(/\s/g, '');
        var pageOrder = { ...order, logbook_code: entry.code, logbook_name: entry.logbookName || entry.code };
        if (code.includes('PHY191'))       await generatePHY191PDF(pdfDoc, pageOrder, logoBytes);
        else if (code.includes('CIT104'))  await generateCIT104PDF(pdfDoc, pageOrder, logoBytes);
        else if (code.includes('CIT191') || code.includes('IFT191')) await generateIFT191PDF(pdfDoc, pageOrder, logoBytes);
        else if (code.includes('BIO191') || code.includes('BIO107')) await generateBIO191PDF(pdfDoc, pageOrder, logoBytes);
        else if (code.includes('MTH101'))  await generateMTH101PDF(pdfDoc, pageOrder, logoBytes);
        else                               await generatePHY191PDF(pdfDoc, pageOrder, logoBytes);
    }
    var pdfBytes = await pdfDoc.save();
    return URL.createObjectURL(new Blob([pdfBytes], { type: 'application/pdf' }));
}
async function generatePHY191PDF(pdfDoc, order, logoBytes) {
    var page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    var font = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRoman);
    var bold = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRomanBold);
    var black = PDFLib.rgb(0, 0, 0);
    await drawLogo(pdfDoc, page, logoBytes, 800, 65);
    drawCentered(page, 'NATIONAL OPEN UNIVERSITY OF NIGERIA', 700, 12, bold, black);
    drawCentered(page, 'FACULTY OF SCIENCE', 680, 12, bold, black);
    drawCentered(page, 'PHYSICS LABORATORY MANUAL', 625, 18, bold, black);
    drawCentered(page, 'COURSE CODE: PHY 191', 585, 11, bold, black);
    drawCentered(page, 'COURSE TITLE: ' + cap(order.logbook_name), 555, 11, bold, black);
    var labelX = 60; var lineStartX = 145; var lineEndX = 535; var startY = 495; var step = 45;
    var fields = [
        { label: 'NAME:', value: cap(order.student_name) },
        { label: 'PROGRAMME:', value: cap(order.programme) },
        { label: 'MATRIC. NO:', value: cap(order.matric_number) },
        { label: 'LEVEL:', value: cap(order.level) }
    ];
    fields.forEach(function(f, i) {
        var y = startY - (i * step);
        page.drawText(f.label, { x: labelX, y: y, size: 11, font: bold, color: black });
        if (f.value) page.drawText(f.value, { x: lineStartX + 4, y: y, size: 13, font: bold, color: black });
        page.drawLine({ start: { x: lineStartX, y: y - 4 }, end: { x: lineEndX, y: y - 4 }, thickness: 0.6, color: black });
    });
    var gY = startY - (4 * step);
    page.drawText('GROUP:', { x: labelX, y: gY, size: 11, font: bold, color: black });
    if (order.student_group) page.drawText(cap(order.student_group), { x: 130, y: gY, size: 13, font: bold, color: black });
    page.drawLine({ start: { x: 125, y: gY - 4 }, end: { x: 400, y: gY - 4 }, thickness: 0.6, color: black });
    page.drawText('DATE:', { x: 415, y: gY, size: 11, font: bold, color: black });
    page.drawLine({ start: { x: 455, y: gY - 4 }, end: { x: 535, y: gY - 4 }, thickness: 0.6, color: black });
}
async function generateCIT104PDF(pdfDoc, order, logoBytes) {
    var page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    var font = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRoman);
    var bold = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRomanBold);
    var black = PDFLib.rgb(0, 0, 0);
    await drawLogo(pdfDoc, page, logoBytes, 800, 60);
    drawCentered(page, 'NATIONAL OPEN UNIVERSITY OF NIGERIA', 700, 14, bold, black);
    drawCentered(page, 'Department of Computer Science', 682, 13, bold, black);
    drawCentered(page, 'CIT 104: Introduction to Computer Science', 645, 12, font, black);
    drawCentered(page, 'LABORATORY MANUAL AND LOG BOOK', 618, 13, bold, black);
    page.drawRectangle({ x: 70, y: 568, width: 455, height: 38, borderColor: black, borderWidth: 1, color: PDFLib.rgb(1, 1, 1) });
    drawCentered(page, "Student's Particulars", 578, 20, bold, black);
    function fieldLine(label, x, y, width, value) {
        if (value) page.drawText(value, { x: x, y: y + 6, size: 13, font: bold, color: black });
        page.drawLine({ start: { x: x, y: y }, end: { x: x + width, y: y }, thickness: 0.7, color: black });
        page.drawText(label, { x: x, y: y - 12, size: 9, font: font, color: black });
    }
    var year = new Date().getFullYear();
    var yearLevel = year + '/' + (order.level || '100');
    fieldLine('Matriculation number', 70, 490, 220, cap(order.matric_number));
    page.drawLine({ start: { x: 300, y: 480 }, end: { x: 300, y: 505 }, thickness: 0.7, color: black });
    fieldLine('Year/Level of Course', 310, 490, 215, yearLevel);
    fieldLine('Name of Student (SURNAME, Other Names)', 70, 430, 455, cap(order.student_name));
    fieldLine('Department', 70, 370, 455, cap(order.department));
    page.drawText('Name of Laboratory Coordinator', { x: 70, y: 310, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 70, y: 322 }, end: { x: 300, y: 322 }, thickness: 0.7, color: black });
    page.drawText('Signature and Date', { x: 420, y: 310, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 420, y: 322 }, end: { x: 525, y: 322 }, thickness: 0.7, color: black });
    page.drawText('Examiner (or Course Coordinator)', { x: 70, y: 255, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 70, y: 267 }, end: { x: 300, y: 267 }, thickness: 0.7, color: black });
    page.drawText('Signature and Date', { x: 420, y: 255, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 420, y: 267 }, end: { x: 525, y: 267 }, thickness: 0.7, color: black });
}
async function generateIFT191PDF(pdfDoc, order, logoBytes) {
    var page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    var font = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRoman);
    var bold = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRomanBold);
    var black = PDFLib.rgb(0, 0, 0);
    await drawLogo(pdfDoc, page, logoBytes, 800, 60);
    drawCentered(page, 'NATIONAL OPEN UNIVERSITY OF NIGERIA', 700, 14, bold, black);
    drawCentered(page, 'Faculty of Computing', 682, 13, bold, black);
    drawCentered(page, 'Department of Information Systems and Technology', 664, 12, bold, black);
    drawCentered(page, 'NOUN-IFT191: Computer Laboratory I', 628, 12, font, black);
    drawCentered(page, 'LABORATORY MANUAL AND LOGBOOK', 602, 13, bold, black);
    page.drawRectangle({ x: 70, y: 552, width: 455, height: 38, borderColor: black, borderWidth: 1, color: PDFLib.rgb(1, 1, 1) });
    drawCentered(page, 'Student Particulars', 562, 20, bold, black);
    function fieldLine(label, x, y, width, value) {
        if (value) page.drawText(value, { x: x, y: y + 6, size: 13, font: bold, color: black });
        page.drawLine({ start: { x: x, y: y }, end: { x: x + width, y: y }, thickness: 0.7, color: black });
        page.drawText(label, { x: x, y: y - 12, size: 9, font: font, color: black });
    }
    var year = new Date().getFullYear();
    var yearLevel = year + '/' + (order.level || '100');
    fieldLine('Matriculation number', 70, 478, 220, cap(order.matric_number));
    page.drawLine({ start: { x: 300, y: 468 }, end: { x: 300, y: 493 }, thickness: 0.7, color: black });
    fieldLine('Year/Level of Course', 310, 478, 215, yearLevel);
    fieldLine('Name of Student (SURNAME, Other Names)', 70, 418, 455, cap(order.student_name));
    fieldLine('Department', 70, 358, 455, cap(order.department));
    page.drawText('Name of Laboratory Coordinator', { x: 70, y: 298, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 70, y: 310 }, end: { x: 300, y: 310 }, thickness: 0.7, color: black });
    page.drawText('Signature and Date', { x: 420, y: 298, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 420, y: 310 }, end: { x: 525, y: 310 }, thickness: 0.7, color: black });
    page.drawText('Examiner (or Course Coordinator)', { x: 70, y: 243, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 70, y: 255 }, end: { x: 300, y: 255 }, thickness: 0.7, color: black });
    page.drawText('Signature and Date', { x: 420, y: 243, size: 9, font: font, color: black });
    page.drawLine({ start: { x: 420, y: 255 }, end: { x: 525, y: 255 }, thickness: 0.7, color: black });
}
async function generateBIO191PDF(pdfDoc, order, logoBytes) {
    var page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    var font = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRoman);
    var bold = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRomanBold);
    var black = PDFLib.rgb(0, 0, 0);
    await drawLogo(pdfDoc, page, logoBytes, 800, 65);
    drawCentered(page, 'NATIONAL OPEN UNIVERSITY OF NIGERIA', 700, 12, bold, black);
    drawCentered(page, 'FACULTY OF SCIENCE', 682, 12, bold, black);
    drawCentered(page, 'LABORATORY MANUAL', 640, 13, bold, black);
    drawCentered(page, 'COURSE CODE: BIO 107', 605, 11, bold, black);
    drawCentered(page, 'COURSE TITLE: GENERAL BIOLOGY PRACTICAL I', 575, 11, bold, black);
    var labelX = 60; var lineStartX = 175; var lineEndX = 535; var startY = 500; var step = 42;
    var fields = [
        { label: 'NAME:', value: cap(order.student_name) },
        { label: 'PROGRAMME:', value: cap(order.programme) },
        { label: 'MATRIC. NO:', value: cap(order.matric_number) },
        { label: 'LEVEL:', value: cap(order.level) },
        { label: 'STUDY CENTRE:', value: cap(order.study_centre) },
        { label: 'PRACTICAL CENTRE:', value: '' }
    ];
    fields.forEach(function(f, i) {
        var y = startY - (i * step);
        page.drawText(f.label, { x: labelX, y: y, size: 11, font: bold, color: black });
        if (f.value) page.drawText(f.value, { x: lineStartX + 4, y: y, size: 13, font: bold, color: black });
        page.drawLine({ start: { x: lineStartX, y: y - 4 }, end: { x: lineEndX, y: y - 4 }, thickness: 0.6, color: black });
    });
    var gY = startY - (6 * step);
    page.drawText('GROUP:', { x: labelX, y: gY, size: 11, font: bold, color: black });
    if (order.student_group) page.drawText(cap(order.student_group), { x: 135, y: gY, size: 13, font: bold, color: black });
    page.drawLine({ start: { x: 130, y: gY - 4 }, end: { x: 400, y: gY - 4 }, thickness: 0.6, color: black });
    page.drawText('DATE:', { x: 415, y: gY, size: 11, font: bold, color: black });
    page.drawLine({ start: { x: 455, y: gY - 4 }, end: { x: 535, y: gY - 4 }, thickness: 0.6, color: black });
}
async function generateMTH101PDF(pdfDoc, order, logoBytes) {
    var page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    var font = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRoman);
    var bold = await pdfDoc.embedFont(PDFLib.StandardFonts.TimesRomanBold);
    var black = PDFLib.rgb(0, 0, 0);
    await drawLogo(pdfDoc, page, logoBytes, 810, 65);
    drawCentered(page, 'NATIONAL OPEN UNIVERSITY OF NIGERIA', 715, 12, bold, black);
    drawCentered(page, 'DEPARTMENT OF MATHEMATICS', 697, 12, bold, black);
    drawCentered(page, 'MATHEMATICS LABOURATORY I', 660, 11, bold, black);
    drawCentered(page, 'LABORATORY MANUAL AND LOG BOOK', 643, 11, bold, black);
    drawCentered(page, "STUDENT'S PARTICULARS", 620, 11, bold, black);
    page.drawRectangle({ x: 210, y: 485, width: 175, height: 115, borderColor: black, borderWidth: 1, color: PDFLib.rgb(1, 1, 1) });
    drawCentered(page, 'Insert', 557, 10, bold, black);
    drawCentered(page, 'Recent', 537, 10, bold, black);
    drawCentered(page, 'Passport', 517, 10, bold, black);
    var year = new Date().getFullYear();
    var yearLevel = year + '/' + (order.level || '100');
    page.drawText(cap(order.matric_number), { x: 55, y: 460, size: 17, font: bold, color: black });
    page.drawLine({ start: { x: 55, y: 450 }, end: { x: 385, y: 450 }, thickness: 0.6, color: black });
    page.drawText('Matriculation number', { x: 55, y: 432, size: 8, font: bold, color: black });
    page.drawText(yearLevel, { x: 400, y: 460, size: 17, font: bold, color: black });
    page.drawLine({ start: { x: 400, y: 450 }, end: { x: 540, y: 450 }, thickness: 0.6, color: black });
    page.drawText('Year/Level of Course', { x: 400, y: 432, size: 8, font: bold, color: black });
    page.drawText(cap(order.student_name), { x: 55, y: 380, size: 17, font: bold, color: black });
    page.drawLine({ start: { x: 55, y: 370 }, end: { x: 540, y: 370 }, thickness: 0.6, color: black });
    page.drawText('Name of Student (Surname, First name, Middle name)', { x: 55, y: 352, size: 8, font: bold, color: black });
    page.drawText(cap(order.department), { x: 55, y: 300, size: 17, font: bold, color: black });
    page.drawLine({ start: { x: 55, y: 290 }, end: { x: 540, y: 290 }, thickness: 0.6, color: black });
    page.drawText('Department', { x: 55, y: 272, size: 8, font: bold, color: black });
    page.drawLine({ start: { x: 55, y: 240 }, end: { x: 290, y: 240 }, thickness: 0.6, color: black });
    page.drawText('Name of Laboratory Co-ordinator', { x: 55, y: 225, size: 8, font: bold, color: black });
    page.drawLine({ start: { x: 400, y: 240 }, end: { x: 540, y: 240 }, thickness: 0.6, color: black });
    page.drawText('Signature and Date', { x: 400, y: 225, size: 8, font: bold, color: black });
    page.drawLine({ start: { x: 55, y: 190 }, end: { x: 290, y: 190 }, thickness: 0.6, color: black });
    page.drawText('Examiner (or Course Co-ordinator)', { x: 55, y: 175, size: 8, font: bold, color: black });
    page.drawLine({ start: { x: 400, y: 190 }, end: { x: 540, y: 190 }, thickness: 0.6, color: black });
    page.drawText('Signature and Date', { x: 400, y: 175, size: 8, font: bold, color: black });
}


export { generateOrderPDF };
