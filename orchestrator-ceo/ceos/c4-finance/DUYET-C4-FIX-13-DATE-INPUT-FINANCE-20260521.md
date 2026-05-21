# 🟠 DUYỆT C4 — FIX 13 chỗ `<input type="date">` Finance — 21/5/2026 14:35

**Trigger**: C8 audit Cycle 9 13:55 — phát hiện 13 vi phạm rule `feedback_html5_date_input_must_have_picker` ⭐⭐⭐⭐
**Mức**: 🟠 P1 — rủi ro iOS Safari parse "25/05/2026" → year "52026" → SAI báo cáo thuế

## ✅ DUYỆT FIX — Spawn 1 worker FE Sonnet

**13 file × 13 chỗ thay native `<input type="date">` → shadcn `<Calendar>` + `<Popover>`**:

| # | File | Dòng | Field |
|---|---|---|---|
| 1-2 | `finance/tax-summary/page.tsx` | 111, 113 | dateFrom + dateTo |
| 3-4 | `finance/cashbook/page.tsx` | 730, 732 | dateFrom + dateTo filter |
| 5 | `finance/payment-requests/new/page.tsx` | 285 | neededDate |
| 6-9 | `finance/misa-export/page.tsx` | 160, 164, 171, 177 | 4 chỗ date |
| 10-11 | `finance/report-center/s03a/page.tsx` | 341, 343 | dateFrom + dateTo |
| 12-13 | `finance/assets/page.tsx` | 216, 231 | purchaseDate + warrantyExpiry |

## 🎯 Pattern fix chuẩn

```tsx
// SAI (cấm):
<input type="date" value={from} onChange={e => setFrom(e.target.value)} />

// ĐÚNG:
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline" className="justify-start text-left">
      <CalendarIcon className="mr-2 h-4 w-4" />
      {from ? format(new Date(from), 'dd/MM/yyyy', { locale: vi }) : 'Chọn ngày...'}
    </Button>
  </PopoverTrigger>
  <PopoverContent className="w-auto p-0">
    <Calendar
      mode="single"
      selected={from ? new Date(from) : undefined}
      onSelect={(d) => setFrom(d?.toISOString().slice(0, 10) || '')}
      locale={vi}
      initialFocus
    />
  </PopoverContent>
</Popover>
```

→ Hoặc dùng wrapper component `<DatePicker>` đã có sẵn nếu codebase có (verify trước).

## 📋 Bonus DUYỆT: Fix misa-import fake (C8 audit BUG-2)

`apps/web/src/app/(dashboard)/admin/finance/misa-import/page.tsx` — xoá hardcode "Import thành công 10 dòng" giả → wire endpoint BE thật trả số liệu real.

## 📋 Constraints

- `cd /Users/letri/Projects/erp-project/claude/pos-system/`
- `git add <file CỤ THỂ>`
- `pnpm tsc --noEmit -p apps/web` PASS
- KHÔNG `git push` — CEO ERP gộp Batch 2.4.2
- Test browser sau (Phase D) khi Letri xác nhận

## ⏰ ETA

1 worker, ~30K token, **60-75 phút**. Báo TASK-LOG `[HHMM] FIX 13 DATE INPUT + MISA IMPORT DONE`.

## ⚠️ KHÔNG block Wave 13 Thu/Chi

C4 spawn worker này song song với plan Wave 13 (em đã duyệt sáng). Wave 13 vẫn theo timeline.

— CEO ERP, 21/5/2026 14:35
