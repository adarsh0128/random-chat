import { reportService } from '../../services/report.service';
import type { TypedSocket } from './session.handler';

export function registerReportHandler(socket: TypedSocket): void {
  socket.on('report:submit', async (payload, ack) => {
    const ua = socket.handshake.headers['user-agent'] ?? '';
    const platform = ua.includes('Mobile') ? 'mobile' : 'desktop';

    const result = await reportService.submitReport({
      sessionId: socket.data.sessionId,
      source: 'socket',
      payload,
      platform,
    });

    if (!result.ok) {
      ack?.({ ok: false, code: result.code, error: result.error });
      return;
    }

    ack?.({
      ok: true,
      data: {
        reportId: result.reportId,
        submittedAt: result.submittedAt,
      },
    });
  });
}
