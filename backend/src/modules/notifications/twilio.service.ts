import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import twilio from 'twilio';
@Injectable({})
export class TwilioService {
  private readonly twilioClient: twilio.Twilio;
  constructor(private readonly configService: ConfigService) {
    this.twilioClient = twilio(
      configService.get('TWILIO_ACCOUNT_SID'),
      configService.get('TWILIO_AUTH_TOKEN'),
    );
  }
  async sendSms(to: string, message: string) {
    console.log('girdi');
    const from = this.configService.get<string>('TWILIO_PHONE_NUMBER');
    return await this.twilioClient.messages.create({
      body: message,
      from,
      to: `whatsapp:${to}`,
    });
  }
}
