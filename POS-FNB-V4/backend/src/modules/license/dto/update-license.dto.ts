import { PartialType } from '@nestjs/swagger';
import { CreateLicenseDto } from './create-license.dto';

/** Tất cả field là optional khi update */
export class UpdateLicenseDto extends PartialType(CreateLicenseDto) {}
