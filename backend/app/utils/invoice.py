from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from datetime import datetime
import io
from typing import List
from app.models.order import Order

def generate_invoice_pdf(order: Order) -> bytes:
    """Generate a premium PDF invoice for an order"""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, 
        pagesize=A4,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    
    # Brand Colors
    BRAND_COLOR = colors.HexColor('#c2854d')  # Gray Orange (Primary)
    LIGHT_ORANGE = colors.HexColor('#f4dbcf')
    TEXT_DARK = colors.HexColor('#1a1a1a')
    TEXT_MUTED = colors.HexColor('#666666')
    
    # Styles
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'InvoiceTitle',
        parent=styles['Heading1'],
        fontSize=28,
        textColor=BRAND_COLOR,
        fontName='Helvetica-Bold',
        spaceAfter=10
    )
    
    subtitle_style = ParagraphStyle(
        'InvoiceSubtitle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=TEXT_MUTED,
        spaceAfter=30
    )
    
    section_header_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading2'],
        fontSize=10,
        textColor=BRAND_COLOR,
        fontName='Helvetica-Bold',
        textTransform='uppercase',
        spaceBefore=20,
        spaceAfter=10
    )
    
    normal_style = ParagraphStyle(
        'NormalStyle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=TEXT_DARK,
        leading=14
    )
    
    label_style = ParagraphStyle(
        'LabelStyle',
        parent=styles['Normal'],
        fontSize=9,
        textColor=TEXT_MUTED,
        fontName='Helvetica-Bold',
        textTransform='uppercase'
    )

    story = []
    
    # Header Section
    header_data = [
        [
            Paragraph("Eon Accessories", title_style),
            Paragraph("INVOICE", ParagraphStyle('InvRight', parent=title_style, alignment=2, fontSize=32, textColor=colors.lightgrey))
        ],
        [
            Paragraph("Premium Silk & Satin Hair Essentials", subtitle_style),
            Paragraph(f"#{order.order_number}", ParagraphStyle('IdRight', parent=normal_style, alignment=2, fontSize=14, fontName='Helvetica-Bold'))
        ]
    ]
    header_table = Table(header_data, colWidths=[3.5*inch, 3.5*inch])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 40))
    
    # Billing & Shipping Info
    info_data = [
        [Paragraph("BILLED TO", label_style), Paragraph("SHIP TO", label_style), Paragraph("DETAILS", label_style)],
        [
            Paragraph(f"<b>{order.user.first_name} {order.user.last_name}</b><br/>{order.user.email}<br/>{order.user.address or ''}<br/>{order.user.city}, {order.user.state}", normal_style),
            Paragraph(f"<b>{order.shipping_first_name} {order.shipping_last_name}</b><br/>{order.shipping_phone}<br/>{order.shipping_address}<br/>{order.shipping_city}, {order.shipping_state}", normal_style),
            Paragraph(f"Date: <b>{order.created_at.strftime('%b %d, %Y')}</b><br/>Status: <b>{order.status.value.upper()}</b><br/>Method: <b>Bank Transfer</b>", normal_style)
        ]
    ]
    info_table = Table(info_data, colWidths=[2.3*inch, 2.3*inch, 2.3*inch])
    info_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 40))
    
    # Items Table
    items_header = [
        Paragraph("<b>PRODUCT</b>", ParagraphStyle('Th', fontSize=9, textColor=colors.white)),
        Paragraph("<b>QTY</b>", ParagraphStyle('Th', fontSize=9, textColor=colors.white, alignment=1)),
        Paragraph("<b>PRICE</b>", ParagraphStyle('Th', fontSize=9, textColor=colors.white, alignment=2)),
        Paragraph("<b>TOTAL</b>", ParagraphStyle('Th', fontSize=9, textColor=colors.white, alignment=2))
    ]
    
    items_data = [items_header]
    
    for item in order.order_items:
        items_data.append([
            Paragraph(f"<b>{item.product.name}</b><br/><font size=8 color='#666666'>{item.variant.size if item.variant else 'Standard'}</font>", normal_style),
            Paragraph(str(item.quantity), ParagraphStyle('Td', alignment=1)),
            Paragraph(f"NGN {item.price_at_time:,.2f}", ParagraphStyle('Td', alignment=2)),
            Paragraph(f"NGN {item.quantity * item.price_at_time:,.2f}", ParagraphStyle('Td', alignment=2))
        ])
    
    items_table = Table(items_data, colWidths=[3.2*inch, 0.8*inch, 1.5*inch, 1.5*inch])
    items_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), BRAND_COLOR),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('TOPPADDING', (0, 0), (-1, -1), 12),
        ('LINEBELOW', (0, 1), (-1, -1), 0.5, colors.lightgrey),
    ]))
    story.append(items_table)
    
    # Summary Table
    summary_data = [
        ['', '', 'Subtotal', f'NGN {order.subtotal:,.2f}'],
        ['', '', 'Shipping', f'NGN {order.shipping_cost:,.2f}'],
        ['', '', 'Tax', f'NGN {order.tax:,.2f}'],
        ['', '', Paragraph("<b>TOTAL</b>", normal_style), Paragraph(f"<b>NGN {order.total:,.2f}</b>", ParagraphStyle('Total', alignment=2, fontSize=12, textColor=BRAND_COLOR))]
    ]
    
    summary_table = Table(summary_data, colWidths=[3.2*inch, 0.8*inch, 1.5*inch, 1.5*inch])
    summary_table.setStyle(TableStyle([
        ('ALIGN', (2, 0), (2, -1), 'LEFT'),
        ('ALIGN', (3, 0), (3, -1), 'RIGHT'),
        ('FONTNAME', (2, -1), (3, -1), 'Helvetica-Bold'),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('BACKGROUND', (2, -1), (3, -1), LIGHT_ORANGE),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 60))
    
    # Footer Section
    footer_data = [
        [Paragraph("PAYMENT INFORMATION", label_style)],
        [Paragraph(f"Payment Method: Bank Transfer<br/>Account: {order.account_number if order.account_number else 'N/A'}<br/>Bank: {order.bank_name if order.bank_name else 'N/A'}", normal_style)],
        [Spacer(1, 20)],
        [Paragraph("Thank you for choosing Eon Accessories for your premium hair care essentials!", ParagraphStyle('Thanks', parent=normal_style, alignment=1, textColor=TEXT_MUTED))]
    ]
    
    for row in footer_data:
        for item in row:
            story.append(item)
            
    # Page numbers and border
    def add_page_number(canvas, doc):
        canvas.saveState()
        canvas.setFont('Helvetica', 8)
        canvas.setFillColor(TEXT_MUTED)
        canvas.drawRightString(A4[0] - 40, 30, f"Page {doc.page} | Eon Accessories")
        # Aesthetic border line at bottom
        canvas.setStrokeColor(BRAND_COLOR)
        canvas.setLineWidth(2)
        canvas.line(40, 20, A4[0] - 40, 20)
        canvas.restoreState()

    doc.build(story, onFirstPage=add_page_number, onLaterPages=add_page_number)
    
    # Get PDF bytes
    pdf_bytes = buffer.getvalue()
    buffer.close()
    
    return pdf_bytes
