import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MailService } from '../mail.service';
import { Public } from '../../../common/decorators/public.decorator';

class TestEmailDto {
  email: string;
}

@ApiTags('Mail')
@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Public()
  @Post('test')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a test email' })
  async sendTestEmail(@Body() dto: TestEmailDto) {
    await this.mailService.sendOtpEmail(dto.email, '123456', 'Test');
    return { message: `Test email sent to ${dto.email}` };
  }
}
