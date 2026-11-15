import nodemailer from 'nodemailer';
import { MailService } from '../../src/utils/mail/mail.service';

jest.mock('nodemailer', () => ({
  __esModule: true,
  default: { createTransport: jest.fn() },
}));

describe('MailService', () => {
  it('creates a transporter and sends configured mail', async () => {
    const sendMail = jest.fn().mockResolvedValue(undefined);
    jest.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail,
    } as never);

    const config = {
      smtpHost: 'mailpit',
      smtpPort: 1025,
      smtpSecure: false,
      smtpUser: undefined,
      smtpPassword: undefined,
      mailFrom: 'noreply@example.com',
    };
    const service = new MailService(config as never);

    await service.sendMail(
      'parent@example.com',
      'Invitation',
      '<p>Hello</p>',
      'Hello',
    );

    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: 'mailpit',
        port: 1025,
        secure: false,
        auth: undefined,
      }),
    );
    expect(sendMail).toHaveBeenCalledWith({
      from: 'noreply@example.com',
      to: 'parent@example.com',
      subject: 'Invitation',
      html: '<p>Hello</p>',
      text: 'Hello',
    });
  });
});
