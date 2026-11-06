import { Injectable } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import { ConfigService } from '../../config/config.service';

@Injectable()
export class MailService {
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: configService.smtpHost,
      port: configService.smtpPort,
      secure: configService.smtpSecure,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
      auth:
        configService.smtpUser && configService.smtpPassword
          ? {
              user: configService.smtpUser,
              pass: configService.smtpPassword,
            }
          : undefined,
    });
  }

  async sendMail(
    emailAddr: string,
    subject: string,
    html: string,
    text: string,
  ): Promise<void> {
    await this.transporter.sendMail({
      from: this.configService.mailFrom,
      to: emailAddr,
      subject,
      html,
      text,
    });
  }
}
