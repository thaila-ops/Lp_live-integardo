
import type { Lead } from '../types/admin.types';

const courseNames: Record<string, string> = {
    'live-enfermagem-urgencia-2027':
        'Live Urgência e Emergência'
};

function formatDate(value: string): string {
    const date = new Date(value.replace(' ', 'T') + 'Z');

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        dateStyle: 'short',
        timeStyle: 'short'
    }).format(date);
}

export async function exportExcel(leads: Lead[]) {
    if (leads.length === 0) {
        throw new Error('Nenhum inscrito para exportar.');
    }

    const ExcelJS = await import('exceljs');

    const workbook = new ExcelJS.Workbook();

    workbook.creator = 'Grupo Integrado';
    workbook.lastModifiedBy = 'Grupo Integrado';
    workbook.company = 'Centro Universitário Integrado';
    workbook.title = 'Relatório de inscritos';
    workbook.subject = 'Live Urgência e Emergência - 2027';
    workbook.description = 'Relatório de inscrições da Pós-Graduação';
    workbook.category = 'Pós-Graduação';
    workbook.created = new Date();
    workbook.modified = new Date();

    const worksheet = workbook.addWorksheet('Inscritos', {
        views: [{ state: 'frozen', ySplit: 1 }]
    });

    worksheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Nome', key: 'nome', width: 35 },
        { header: 'E-mail', key: 'email', width: 40 },
        { header: 'WhatsApp', key: 'whatsapp', width: 22 },
        { header: 'Graduação', key: 'graduacao', width: 18 },
        { header: 'Curso', key: 'curso', width: 38 },
        { header: 'Status', key: 'status', width: 20 },
        { header: 'Data de inscrição', key: 'data', width: 25 }
    ];

    leads.forEach((lead) => {
        worksheet.addRow({
            id: lead.id,
            nome: String(lead.nome),
            email: String(lead.email),
            whatsapp: String(lead.whatsapp),
            graduacao: String(lead.graduacao),
            curso: courseNames[lead.curso_slug] || lead.curso_slug,
            status: String(lead.status),
            data: formatDate(lead.created_at)
        });
    });

    const header = worksheet.getRow(1);

    header.height = 30;

    header.eachCell((cell) => {
        cell.font = {
            bold: true,
            color: { argb: 'FFFFFFFF' },
            size: 11
        };

        cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF512D80' }
        };

        cell.alignment = {
            vertical: 'middle',
            horizontal: 'center'
        };
    });

    worksheet.getColumn('whatsapp').numFmt = '@';

    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        row.height = 23;

        row.eachCell((cell) => {
            cell.alignment = {
                vertical: 'middle'
            };

            if (rowNumber % 2 === 0) {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF5F0FA' }
                };
            }
        });
    });

    worksheet.autoFilter = 'A1:H1';

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([new Uint8Array(buffer)], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `inscritos-live-integrado-${date}.xlsx`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

