# C3-AI-RESEARCH-ROADMAP.md
> C3 CEO-AI — Research Roadmap, v1.0 — 2026-04-21
> Model: claude-opus-4-7 | Task: C3-001 | Sprint 4

---

## TÓM TẮT CHIẾN LƯỢC

Wecha đang xây dựng **moat technology** trong ngành F&B Việt Nam thông qua AI chuyên sâu —
không phải AI generic, mà AI **được huấn luyện trên kiến thức F&B VN thực tế**.

Lợi thế cạnh tranh: dữ liệu POS + công thức + SOP nội bộ → context mà GPT/Gemini không có.

---

## 7 AI RESEARCH PROJECTS — PRIORITY MATRIX

| # | Project | Priority | Effort | Dependency | Value |
|---|---------|----------|--------|------------|-------|
| A1 | Food Chemistry AI | P1 | 3 tháng | Dataset F&B VN | Moat |
| A2 | Ingredient Interaction Matrix | P1 | 2 tháng | A1 | Moat |
| A3 | Menu Engineering AI | P0 | 3 tuần | POS data | Revenue |
| A4 | Pricing Optimization | P1 | 6 tuần | POS + competitor | Revenue |
| A5 | Waste Prediction | P2 | 4 tuần | Inventory history | Cost |
| A6 | Trend Detection | P2 | 4 tuần | TikTok API + scraping | R&D |
| A7 | Nutritional Calculator | P1 | 4 tuần | Ingredient DB VN | Compliance |

---

## A1 — FOOD CHEMISTRY AI

### Mô tả
AI phân tích phản ứng hóa học trong thực phẩm: acid-base balance, oxidation prevention,
emulsification stability, caramelization control, Maillard reaction predict.

### Ứng dụng thực tế Wecha
- Barista hỏi: "Cà phê sữa đá bị tách lớp — fix thế nào?" → AI phân tích emulsion
- Chef hỏi: "Bánh mì không nở đủ — nguyên nhân?" → AI trace back yeast + gluten + temperature
- Thay nguyên liệu: "Hết bơ, có thể dùng margarine tỷ lệ bao nhiêu?" → compatibility score

### Stack đề xuất
```
Input: mô tả vấn đề (text VN) + danh sách nguyên liệu
Retrieval: RAG → knowledge base hóa học F&B (PubChem, FoodData Central USDA, FSIS)
LLM: Claude Sonnet + system prompt chuyên sâu + few-shot examples
Output: phân tích root cause + solution + recipe adjustment suggestion
```

### Dataset nguồn (public, verified)
| Dataset | Source | Records | Relevance |
|---------|--------|---------|-----------|
| FoodData Central | USDA (fdc.nal.usda.gov) | 1M+ | Thành phần dinh dưỡng |
| Flavor Network | Yong-Yeol Ahn et al. 2011 | 381 ingredients | Pairing prediction |
| FooDB | www.foodb.ca | 1000+ foods | Phytochemicals |
| FlavorDB | NCBI / Bagler lab | 25K+ molecules | Aroma compounds |
| PubChem | NIH | 111M+ | Chemical properties |

**Lưu ý VN-specific:** cần bổ sung dataset nguyên liệu VN (rau mùi tàu, nước mắm,
lá chanh, mắm tôm, quả me) — không có trong USDA đầy đủ.
Nguồn: VinaFoods database (Viện Công nghệ Sinh học), cần liên hệ thu thập.

### Effort
- 4 tuần: research + data pipeline + prototype RAG
- 4 tuần: fine-tune prompt + domain expert review
- 4 tuần: integration + production

---

## A2 — INGREDIENT INTERACTION MATRIX

### Mô tả
Knowledge graph 5000+ nguyên liệu F&B VN với:
- **Compatibility score** (0-100): kết hợp ngon/không ngon/độc
- **Flavor profile**: sweet/sour/bitter/salty/umami + secondary notes
- **Allergen detection**: 14 nhóm dị ứng EU + VN specifics (gluten, peanut, seafood)
- **Substitution graph**: khi hết nguyên liệu → suggest thay thế tương đương

### Schema đề xuất
```sql
CREATE TABLE ingredients (
  id SERIAL PRIMARY KEY,
  name_vn VARCHAR(200),
  name_en VARCHAR(200),
  category VARCHAR(50),  -- spice/sauce/protein/carb/fat/dairy/produce
  flavor_sweet FLOAT, flavor_sour FLOAT, flavor_bitter FLOAT,
  flavor_salty FLOAT, flavor_umami FLOAT, flavor_notes TEXT[],
  allergen_groups TEXT[],  -- ['gluten','nuts','shellfish']
  vn_regional_notes TEXT   -- "Phổ biến miền Nam, ít dùng miền Bắc"
);

CREATE TABLE ingredient_interactions (
  ingredient_a INT REFERENCES ingredients(id),
  ingredient_b INT REFERENCES ingredients(id),
  compatibility_score FLOAT,  -- -1 (tệt) đến +1 (xuất sắc)
  interaction_type VARCHAR(50),  -- 'flavor_enhancing','texture_clash','chemical_reaction'
  notes TEXT,
  source VARCHAR(100),  -- 'FlavorDB','expert_review','POS_data_derived'
  PRIMARY KEY (ingredient_a, ingredient_b)
);
```

### Priority: P1 — prerequisite cho A1 và Menu Engineering

---

## A3 — MENU ENGINEERING AI (P0 — NGAY SPRINT 4)

### Mô tả
Phân loại menu theo BCG matrix Boston Consulting Group (1970, Cornell Hotel & Restaurant
Administration Quarterly adaptation by Kasavana & Smith 1982):
- **⭐ Star**: high profit + high popularity → maintain, feature prominently
- **🐄 Plow Horse**: low profit + high popularity → optimize cost
- **❓ Puzzle**: high profit + low popularity → promote, reposition  
- **🐕 Dog**: low profit + low popularity → remove or rebrand

### Input từ POS hiện có
```
ERP đã có: sales_orders, order_items, products, costs
Cần tính: contribution_margin = revenue - variable_cost per item
Cần tính: popularity = # orders / total orders trong kỳ
```

### Algorithm
```python
# Menu Engineering Matrix
def classify_menu_item(contribution_margin, popularity, median_cm, median_pop):
    if contribution_margin >= median_cm and popularity >= median_pop:
        return "STAR"
    elif contribution_margin < median_cm and popularity >= median_pop:
        return "PLOW_HORSE"
    elif contribution_margin >= median_cm and popularity < median_pop:
        return "PUZZLE"
    else:
        return "DOG"
```

### AI Layer bổ sung (beyond basic classification)
- **Seasonality correction**: remove seasonal bias trước khi classify
- **Branch comparison**: món A là Star ở Q1 nhưng Dog ở Q3 → tại sao?
- **Natural language insight**: "Bánh mì pate là Plow Horse — margins thấp vì bơ tăng giá.
  Gợi ý: tăng giá 5k hoặc đổi sang bơ thực vật blend."

### Effort: 3 tuần — có thể ship sớm nhất trong 7 projects

---

## A4 — PRICING OPTIMIZATION

### Mô tả
Dynamic pricing suggestion dựa trên:
- Price elasticity curve per category (beverages vs food vs combo)
- Regional benchmark: Q1/Q3/Q7 vs Hà Nội vs Đà Nẵng
- Seasonal patterns: Tết, hè, mùa mưa
- Competitor intelligence (manual input + scraping periodic)

### Methodology
Nguồn: Nagle & Hogan "The Strategy and Tactics of Pricing" (5th ed.) + F&B VN specific.

Price sensitivity formula:
```
E = (ΔQ/Q) / (ΔP/P)
E < -1 → elastic (giảm giá tăng doanh thu)
E > -1 → inelastic (giữ giá hoặc tăng an toàn)
```

**Hạn chế cần nêu rõ:** Wecha chưa có đủ 12+ tháng POS data với price variations
để fit elasticity curve chính xác. Phase 1 nên dùng industry benchmark trước, sau đó
calibrate với data thực tế của Wecha sau 6 tháng.

Benchmark ngành F&B VN (nguồn: Euromonitor VN 2024, iPOS.vn Annual Report 2024):
- Beverages margin: 60-70%
- Food margin: 35-50%
- Combo discount ceiling: 15%

---

## A5 — WASTE PREDICTION

### Mô tả
Forecast nguyên liệu hết hạn → trigger action tự động:
- **Alert**: 3 ngày trước expiry → báo đổi vào mẫu sản phẩm hôm đó
- **Discount rule**: 2 ngày trước → auto tạo Flash Deal 20% cho POS
- **Write-off**: sau expiry → tự động journal entry cost của waste

### Model
Time-series + classification:
```
Input: purchase_history, usage_rate, expiry_dates, seasonality
Model: LightGBM hoặc Prophet (Facebook, open source)
Output: P(waste) per SKU per ngày
Threshold: P > 0.7 → trigger alert
```

### Benchmark accuracy
Nghiên cứu: "Food waste prediction in restaurant supply chains using ML" — 
Soto-Silva et al. (Journal of Cleaner Production, 2021): MAPE < 12% với Prophet.

---

## A6 — TREND DETECTION

### Mô tả
Monitor TikTok/Instagram VN → detect F&B trends → suggest R&D topics cho Wecha.

### Stack
```
Data sources:
- TikTok hashtag: #foodvietnam, #traBubble, #cakevn, #banhmi (TikTok Research API)
- Instagram: hashtag monitoring (Graph API)
- Shopee food category search trends (manual quarterly)
- Báo điện tử: VnExpress ẩm thực, Kenh14, Foody scraping

Pipeline:
Collect → Deduplicate → Vietnamese NLP sentiment → Topic clustering
→ Trend velocity score → Dashboard report
```

**Giới hạn pháp lý:** TikTok Research API chỉ open cho academic/research org.
Wecha có thể dùng qua partner hoặc manual data collection ban đầu.

---

## A7 — NUTRITIONAL CALCULATOR

### Mô tả
Tự động tính dinh dưỡng cho mỗi món trong menu: calo, protein, carb, fat, sodium.
Cần cho: menu labeling, health-conscious marketing, HACCP compliance (ISO 22000).

### Methodology
Weighted average from ingredients:
```
nutrition_per_serving = Σ (ingredient_weight_g × nutrition_per_100g) / 100
```

Data source: USDA FoodData Central API + VN food composition table
(Bảng thành phần thực phẩm Việt Nam — Viện Dinh dưỡng Quốc gia, 2007 + update 2019).

### Integration với ERP
- Mỗi BOM công thức → auto calculate khi save
- Hiển thị trên menu digital / POS
- Alert khi món có sodium > 1500mg (WHO daily limit guidance)

---

## DEPENDENCY MAP

```
A2 (Ingredient Matrix) ──→ A1 (Food Chemistry AI)
                       ──→ A5 (Waste Prediction)
A3 (Menu Engineering)  ──→ A4 (Pricing Optimization) [data shared]
A7 (Nutritional Calc)  [standalone, no dependency]
A6 (Trend Detection)   [standalone, feeds into A1/A3 as context]
```

---

## IMPLEMENTATION TIMELINE

| Quarter | Projects | Milestone |
|---------|----------|-----------|
| Q2/2026 | A3, A7 | Ship 2 features dùng ngay — data đã có |
| Q3/2026 | A2, A4 | Build ingredient knowledge base + pricing v1 |
| Q4/2026 | A1, A5 | Chemistry AI + waste prediction |
| Q1/2027 | A6 | Trend detection (cần TikTok API partnership) |

---

*Cập nhật: 2026-04-21 — C3 CEO-AI — Task C3-001*
