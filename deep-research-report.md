# Blueprint sản phẩm website tính kcal vui nhộn song ngữ Việt/Anh

## Định vị sản phẩm, thị trường và khoảng trống cạnh tranh

### Tóm tắt quyết định sản phẩm

**Yêu cầu đã xác định:** website cho phép người dùng chọn các card thực phẩm, đồ uống, nguyên liệu hoặc món ăn; thay đổi khẩu phần và đơn vị; tổng kcal cập nhật tức thì; hỗ trợ tối thiểu 300 thực phẩm; giao diện Việt/Anh; đăng nhập để lưu thực đơn và lịch ăn; công nghệ Next.js, Node.js và PostgreSQL.

**Đề xuất cốt lõi:** không xây thêm một “MyFitnessPal bản nhỏ”. Cạnh tranh bằng trải nghiệm **“calorie calculator as entertainment”**: thao tác cực nhanh, dữ liệu có provenance rõ ràng, món Việt được ưu tiên, mascot phản ứng theo bối cảnh, và sự hài hước luôn nhắm vào **tình huống ăn uống**, không nhắm vào hình thể, cân nặng, ý chí hay giá trị con người.

MyFitnessPal hiện quảng bá hơn 18 triệu thực phẩm toàn cầu, có nhật ký, mục tiêu calories/macros và meal planner; Cronometer tập trung mạnh vào độ chính xác, hơn 95 chất dinh dưỡng và cơ sở dữ liệu thực phẩm được xác minh; YAZIO quảng bá hơn 4 triệu thực phẩm cùng planner, barcode và recipes; Lose It! quảng bá hàng chục triệu mục thực phẩm cùng ảnh/voice logging và meal planning. Vì vậy, cố thắng bằng số lượng record ngay từ đầu là một cuộc chơi rất bất lợi. citeturn738868search6turn738868search1turn738868search8turn738868search19

Khoảng trống đáng khai thác là:

| Trục | App calorie truyền thống | Sản phẩm đề xuất |
|---|---|---|
| Điểm vào | Search → log → diary | Card → click → thấy kcal ngay |
| Cảm giác | Công cụ sức khỏe | Toy/tool lai |
| Món Việt | Có nhưng chất lượng không đồng đều | Curated first-class catalog |
| Humor | Ít hoặc không | Thành personality chính |
| Judgment | Dễ tạo cảm giác “over/under budget” | Không phán xét con người |
| Login | Thường cần sớm | Guest dùng đầy đủ calculator |
| Data | Database lớn | Database nhỏ hơn nhưng provenance rõ |
| Bilingual | Localization | VI/EN là native product constraint |
| Mục tiêu | Weight-centric | Goal hoàn toàn optional |
| Gamification | Streak, deficit, weight | Discovery, planning, variety, collections |

Cronometer đặc biệt cho thấy một phân khúc người dùng quan tâm đến provenance và dữ liệu được kiểm chứng, trong khi USDA FoodData Central cung cấp Foundation Foods, FNDDS, SR Legacy và branded foods với provenance riêng. Đây là cơ sở tốt để biến “Nguồn dữ liệu” thành một phần UI thay vì giấu trong backend. citeturn738868search5turn328012search3

### Đối tượng Việt Nam

Persona chính không nên là “người đang giảm cân”, vì định vị đó nhanh chóng kéo sản phẩm vào cạnh tranh trực tiếp với các ứng dụng fitness lớn và dễ khiến humor biến thành body-shaming. Nên ưu tiên bốn nhóm: người tò mò “bữa này khoảng bao nhiêu kcal?”, người tập gym hoặc theo dõi năng lượng nhưng không muốn diary phức tạp, người thường ăn món Việt với đơn vị như bát/chén/tô/trái/miếng/muỗng, và người thích chia sẻ kết quả vui lên mạng xã hội.

Dữ liệu Việt Nam là một lợi thế thật sự. Cổng Thông tin Dinh dưỡng Quốc gia của Viện Dinh dưỡng hiện có công cụ tra cứu thực phẩm theo 100 g phần ăn được, hỗ trợ tên Việt/Anh, nhóm, nguồn gốc và năng lượng; Viện cũng có cơ sở riêng cho món ăn. citeturn328012search6turn172177view0

### Đối tượng quốc tế

Phiên bản EN nên phục vụ một “global basic catalog” gồm staples, protein, fruit, vegetables, drinks, dairy, bakery, snacks và một nhóm “Vietnamese food” đủ tốt để trở thành điểm độc đáo. FNDDS phù hợp đặc biệt tốt với sản phẩm này vì ngoài nutrient values, USDA còn cung cấp household portions và gram weights, ví dụ cup, tablespoon, fruit hoặc piece. citeturn712578search0turn712578search4

### Positioning statement

> **VI:** “Tính kcal nhanh như chọn món, vui như xem bạn mình bình luận bữa ăn.”
>
> **EN:** “Count calories like picking food cards, with commentary that has personality.”

Không nên sử dụng các claim như “ăn đúng”, “ăn sạch”, “bữa ăn tốt/xấu”, “guilty food” hoặc “cheat meal”. Calories là đơn vị năng lượng; bản thân con số kcal không mô tả đầy đủ chất lượng chế độ ăn. FDA mô tả calories là lượng năng lượng từ carbohydrate, fat, protein và alcohol; WHO nhấn mạnh chế độ ăn lành mạnh còn liên quan đến adequacy, balance, moderation và diversity. citeturn943153search0turn943153search4

## Bản sắc vui nhộn, naming, mascot và hệ thống phản hồi

### Naming

Tên thương hiệu nên đủ dễ phát âm bằng cả tiếng Việt lẫn tiếng Anh, không quá “fitness bro”, không ám chỉ giảm cân và có thể biến thành động từ hoặc catchphrase.

| Candidate | Ý tưởng | Nhận xét |
|---|---|---|
| **Kalo** | từ “calorie” Việt hóa | đơn giản, mascot-friendly |
| **Kcalo** | kcal + hello | techy hơn |
| **NomNometer** | nom nom + meter | rất playful, English-first |
| **BiteCount** | count each bite | rõ chức năng, ít character |
| **NomCal** | nom + calorie | ngắn |
| **Kiki Kcal** | mascot-led brand | dễ xây IP |
| **Ăn Bao Nhiêu? / How Much Did I Eat?** | descriptive | tốt cho campaign hơn brand |

**Đề xuất:** dùng working name **Kalo** và mascot **Kalo**, nhưng phải thực hiện trademark/domain/app-store clearance trước khi chốt; các tên trên là ý tưởng, không phải xác nhận tính khả dụng pháp lý.

### Mascot

Kalo nên là một “food blob” hoặc chiếc bát nhỏ có mặt, thay đổi biểu cảm nhưng không thay đổi hình thể theo lượng kcal. Đây là chi tiết quan trọng: không cho mascot “béo lên” khi user thêm đồ ăn hoặc “gầy đi” khi giảm kcal.

Mascot có thể mang prop theo context: kính khi phân tích, quạt giấy khi bữa ăn hoành tráng, áo mưa khi user chọn rất nhiều nước uống, chef hat khi meal có nhiều ingredients, sleeping cap cho late-night meal.

Personality Bible:

| Rule | VI | EN |
|---|---|---|
| Châm biếm tình huống | “Cái tô này có tham vọng.” | “This bowl has ambitions.” |
| Không châm biếm người | Không: “Bạn ăn ghê vậy.” | Never: “You eat too much.” |
| Không moralize | Không “xấu/tốt” | No “good/bad food” |
| Không ăn ít = thắng | Không khen vì kcal thấp | Never reward restriction |
| Không exercise compensation | Không “chạy 5 km để đốt” | Never “run this off” |
| Context first | breakfast ≠ snack ≠ dinner | breakfast ≠ snack ≠ dinner |
| Opt-out | “Tắt cà khịa” | “No jokes mode” |

### Tách “mức độ hài” khỏi “mức độ kcal”

Đây là quyết định thiết kế quan trọng nhất.

Không nên xây:

```text
0–300 kcal = LEVEL 1 GOOD
300–600 = LEVEL 5
>1200 = LEVEL 10 BAD
```

Mô hình đó biến humor thành một hệ thống phán xét năng lượng.

Thay vào đó, engine có hai dimension:

```text
contextBucket =
  NO_GOAL
  BELOW_REFERENCE
  AROUND_REFERENCE
  ABOVE_REFERENCE
  LARGE_RELATIVE_TO_REFERENCE

humorIntensity = 1..10
```

`humorIntensity` do người dùng chọn hoặc mặc định 5; `contextBucket` chỉ dùng để chọn nội dung phù hợp.

Nếu user **không đặt mục tiêu**, engine không đánh giá “cao/thấp hơn nên ăn”. Nó chỉ mô tả quy mô hoặc thành phần:

```text
small_selection
normal_meal
multi_course
drink_heavy
protein_heavy
fruit_party
sauce_plot_twist
late_night
breakfast
snack
```

Nếu user tự đặt một target, UI luôn dùng ngôn ngữ **“so với mục tiêu bạn đã đặt”**, không dùng “bạn nên”.

### Mười cấp độ humor

Các ví dụ dưới đây là **copy đề xuất**, không phải health advice.

| Level | VI | EN |
|---|---|---|
| 1 — Gentle | “Đã tính xong. Kalo xin phép không làm quá.” | “Calculated. Kalo will remain professionally calm.” |
| 2 — Warm | “Một bữa rất có tổ chức. Hiếm thấy, xin chúc mừng.” | “A surprisingly organized meal. Respect.” |
| 3 — Playful | “Cơm, thịt, rau. Bộ ba đang làm đúng nghề của mình.” | “Carbs, protein, veggies. Everyone showed up for work.” |
| 4 — Cheeky | “Thêm một món nữa và đây chính thức thành cuộc họp.” | “Add one more item and this officially becomes a meeting.” |
| 5 — Default | “Kalo đã kiểm kê. Không ai trốn được khỏi bảng tính.” | “Inventory complete. Nothing escapes the spreadsheet.” |
| 6 — Saucy | “Nước sốt vừa bước vào và thay đổi cốt truyện.” | “The sauce just entered and changed the plot.” |
| 7 — Dramatic | “Đây không còn là snack. Đây là một sự kiện có catering.” | “This is no longer a snack. This is a catered event.” |
| 8 — Theatrical | “Chiếc đĩa này có opening act, main act và encore.” | “This plate has an opening act, a main act, and an encore.” |
| 9 — Epic | “Kalo cần bảng Excel thứ hai. Bữa ăn này có lore.” | “Kalo needs a second spreadsheet. This meal has lore.” |
| 10 — Maximum chaos | “Máy tính vẫn ổn. Kalo thì cần một phút để xử lý quy mô của tác phẩm này.” | “The calculator is fine. Kalo needs a moment to process the scale of this production.” |

### Copy theo context

**Khi thấp hơn mục tiêu tự đặt:**

> VI: “Bạn đang thấp hơn mốc bạn tự đặt cho bữa này. Đây là dữ liệu, không phải bảng điểm.”
>
> EN: “You’re below the reference you set for this meal. That’s information, not a score.”

**Khi gần target:**

> VI: “Con số đang quanh mốc bạn chọn. Kalo đánh dấu, không trao huy chương.”
>
> EN: “You’re around your chosen reference. Logged, not graded.”

**Khi vượt target:**

> VI: “Bữa này cao hơn mốc bạn đặt. Không có còi báo động; chỉ có toán.”
>
> EN: “This meal is above the reference you set. No sirens. Just math.”

**Khi không có target:**

> VI: “742 kcal. Hết. Không có đạo lý rút ra từ một con số.”
>
> EN: “742 kcal. That’s the number. No morality lesson attached.”

**Khi user thêm sauce/oil:**

> VI: “Plot twist: dầu ăn cũng có mặt trong phép tính.”
>
> EN: “Plot twist: cooking oil made it into the calculation.”

**Khi meal có 8+ món:**

> VI: “Kalo đang chuyển từ máy tính sang quản lý dự án.”
>
> EN: “Kalo is transitioning from calculator to project manager.”

### Safety copy

Footer calculator:

> **VI:** “Kcal đo năng lượng, không phải chất lượng toàn bộ bữa ăn. Giá trị thực tế có thể thay đổi theo giống thực phẩm, thương hiệu, công thức, cách chế biến và khẩu phần.”
>
> **EN:** “Calories measure energy, not the full nutritional quality of a meal. Actual values vary by variety, brand, recipe, preparation, and portion size.”

FDA cũng lưu ý serving size trên nhãn là lượng thường được tiêu thụ, không phải khuyến nghị phải ăn bao nhiêu; vì thế UI nên gọi `serving` là “khẩu phần tham chiếu / reference serving”, không phải “recommended serving”. citeturn943153search3turn943153search8

## UX, user journeys, wireframe và gamification

### Trang chủ nên là calculator, không phải landing page

Hero chỉ cần khoảng 20–25% viewport trên desktop. Phần còn lại phải thấy ngay card thức ăn.

```text
┌──────────────────────────────────────────────────────┐
│ KALO                 Search      VI | EN      Sign in│
│                                                      │
│ Hôm nay ăn gì? / What's on the plate?                │
│ Chọn món. Kalo lo phần toán.                          │
│ Pick your food. Kalo handles the math.                │
│                                                      │
│ [ Search food / Tìm món... ]       [Filters]         │
├───────────────────────────────────┬──────────────────┤
│ Categories                        │ YOUR PLATE       │
│ [Cơm] [Thịt] [Rau] [Trái cây]    │ 3 items          │
│                                   │                  │
│ ┌────────┐ ┌────────┐ ┌────────┐ │ Rice    200 g   │
│ │ 🍚     │ │ 🍗     │ │ 🥦     │ │ Chicken 120 g   │
│ │ Cơm    │ │ Gà     │ │ Broc.  │ │ Broc.   100 g   │
│ │ Rice   │ │Chicken │ │        │ │                  │
│ │ +      │ │ +      │ │ +      │ │ TOTAL  612 kcal │
│ └────────┘ └────────┘ └────────┘ │                  │
│                                   │ “Không có đạo lý │
│                                   │  ở đây. Chỉ toán.”│
│                                   │                  │
│                                   │ [Save meal]      │
└───────────────────────────────────┴──────────────────┘
```

Mobile dùng sticky bottom bar:

```text
[ 4 món / items ]          [ 684 kcal ↑ ]
```

tap mở bottom sheet toàn bộ plate.

### Food card

Card không nên nhồi đủ nutrition facts.

```text
🍌
Chuối tiêu
Banana
89 kcal / 100 g   [USDA/NIN]
[ + Add ]
```

Sau khi add:

```text
Chuối / Banana
[-] 1 [quả ▼] [+]
≈ 118 g
105 kcal
```

Nguồn và trạng thái xác minh nên visible bằng tooltip:

```text
✓ Verified source
USDA FoodData Central
FDC ID: ...
Updated: ...
```

### Unit picker

Mỗi food có unit riêng, không sử dụng global conversion table mù quáng.

Ví dụ:

```text
Rice:
g
oz
cup cooked
bowl / bát

Egg:
g
piece small
piece medium
piece large

Milk:
ml
L
cup
glass

Pho:
bowl
½ bowl
custom g
```

FNDDS cung cấp gram weights cho household portions và khuyến nghị tính nutrient của portion theo `N = V × W / 100`; đây là cùng nguyên tắc backend nên sử dụng. citeturn712578search0

### Journey guest

```text
Home
→ chọn food card
→ chỉnh quantity
→ tổng kcal cập nhật instant
→ mascot phản ứng
→ share result
→ Save meal?
→ Login/signup only here
```

Không ép signup trước value moment.

### Journey user đã đăng nhập

```text
Dashboard
→ Today
→ Breakfast / Lunch / Dinner / Snack
→ Add saved meal OR build new
→ Save to date
→ Calendar
→ duplicate meal
→ edit portions
```

### Meal template

```text
“Bữa sáng công sở / Office breakfast”

Cà phê sữa đá    1 ly
Bánh mì trứng    1 phần
Chuối            1 quả

≈ XXX kcal
```

Khi source nutrition thay đổi, meal cũ không được thay đổi lịch sử một cách âm thầm. Meal item cần snapshot calorie density/source version tại thời điểm lưu.

### Calendar

Người dùng chọn timezone IANA, mặc định suy ra từ browser và xác nhận trong Settings:

```text
Asia/Ho_Chi_Minh
America/Los_Angeles
Europe/London
```

Lưu event bằng UTC instant cộng với timezone của lịch; với recurring meal schedule, lưu **local wall-clock + timezone**, rồi generate occurrence. Điều này tránh lỗi daylight-saving cho người dùng quốc tế.

### Gamification lành mạnh

Gamification nên thưởng cho **khám phá và sử dụng sản phẩm**, không thưởng cho ăn ít.

| Cơ chế tốt | Ví dụ |
|---|---|
| Food explorer | thử 20 loại rau khác nhau |
| Cuisine passport | Vietnam, Japan, Mexico… |
| Planner badge | lên kế hoạch trước 3 bữa |
| Recipe builder | tạo 5 meal templates |
| Seasonal collection | fruits mùa hè |
| Data nerd | xem provenance 10 lần |
| Local hero | dùng 20 món Việt |

Không tạo badge “7 ngày dưới calorie target”, “zero cheat meals”, “burned more than eaten”, hoặc streak reset mang tính trừng phạt.

WHO hiện mô tả healthy diet thông qua adequacy, balance, moderation và diversity, hỗ trợ việc gamify variety hơn là biến calorie deficit thành điểm số đạo đức. citeturn943153search4

### Accessibility

Mục tiêu release nên là **WCAG 2.2 AA**. WCAG 2.2 là W3C Recommendation và đã được phê duyệt thành ISO/IEC 40500:2025. citeturn384199search4turn384199search5

Card phải là button thực sự; không dùng màu làm tín hiệu duy nhất; emoji mascot phải có `aria-hidden` nếu decorative; total kcal dùng `aria-live="polite"` nhưng debounce để screen reader không đọc liên tục; unit dropdown keyboard-operable; focus state rõ; reduce-motion phải tắt animation mascot.

## Dữ liệu dinh dưỡng và chiến lược seed 300+

### Thứ tự ưu tiên nguồn

**USDA FoodData Central** nên là nguồn mặc định cho generic ingredients quốc tế. API có Food Search và Food Details; dữ liệu được USDA phát hành dưới CC0 1.0/public domain, và USDA yêu cầu attribution dù không bắt buộc xin phép. Default API limit hiện là 1.000 request/giờ/IP; API key không được đưa ra client. citeturn328012search0

FDC hiện có các data type khác nhau: Foundation Foods là dữ liệu phân tích cho commodities/minimally processed foods; FNDDS tập trung foods/beverages được báo cáo trong NHANES và có portion weights; Branded Foods dựa trên label/manufacturer data; SR Legacy là dữ liệu lịch sử. Foundation Foods có lịch cập nhật hai lần/năm, Branded Foods cập nhật hàng tháng qua API. citeturn328012search3turn328012search10

Download mới nhất tại thời điểm nghiên cứu là Foundation Foods October 2026, Branded Foods October 2026 và FNDDS 2021–2023; USDA cung cấp CSV lẫn JSON. citeturn712578search2

**Viện Dinh dưỡng Quốc gia** nên được ưu tiên cho thực phẩm và món Việt khi có record phù hợp. Portal của Viện cung cấp giá trị trên 100 g phần ăn được và có dữ liệu món ăn riêng. citeturn328012search6turn172177view0

Tuy nhiên, trang Viện ghi rõ bản quyền thuộc Viện Dinh dưỡng Quốc gia và “Bảng thành phần thực phẩm Việt Nam” là một ấn phẩm của Viện/Bộ Y tế; tôi không tìm thấy trên nguồn chính thức một giấy phép open-data tương đương CC0. Vì vậy, **không nên scrape và tái phân phối toàn bộ bảng trong production trước khi có xác nhận quyền sử dụng**. Đây là vấn đề cần legal/licensing clearance. citeturn172177view0turn551429search2

**Open Food Facts** phù hợp cho packaged/branded foods, barcode và sản phẩm địa phương. API v3 hiện là version được khuyến nghị cho integration mới; database dùng ODbL, individual contents dùng Database Contents License và images dùng CC BY-SA. OFF cũng cảnh báo dữ liệu do cộng đồng cung cấp có thể không chính xác hoặc đầy đủ. citeturn328012search4turn328012search5

Vì ODbL có nghĩa vụ riêng đối với reuse, không nên naïvely merge toàn bộ OFF vào database proprietary mà không xem xét licensing architecture. Một cách thực dụng là giữ `source_dataset` và provenance độc lập, chỉ cache record cần thiết, attribution rõ ràng và có legal review trước khi public database download/export.

### Data trust model

Mỗi record cần có trạng thái:

```text
VERIFIED_PRIMARY
VERIFIED_SECONDARY
BRAND_LABEL
COMMUNITY_UNVERIFIED
INTERNAL_RECIPE
NEEDS_VERIFICATION
RETIRED
```

Không bao giờ chỉ có:

```text
banana = 89
```

Mà phải là:

```text
food
source
source_food_id
food_state
basis
energy_kcal
source_release
retrieved_at
verification_status
```

### Ví dụ dữ liệu đã xác minh từ nguồn hiện có

Các giá trị dưới đây chỉ được đưa ra khi nguồn tìm được trực tiếp:

| Food | Basis | kcal | Source |
|---|---:|---:|---|
| Sữa bò tươi / Fresh cow milk | 100 g | 74 | NIN |
| Sữa đặc có đường Việt Nam / Sweetened condensed milk | 100 g | 336 | NIN |
| Gạo nếp trắng sống / White glutinous rice, raw | 100 g | 348 | NIN |
| Phô mai nguyên béo / Whole-fat cheese | 100 g | 380 | NIN |
| Vừng khô / Sesame seeds | 100 g | 582 | NIN 2017 table |
| Phở bò chín, recipe example | documented serving | 352 | NIN common-dish document |

Nguồn trực tiếp cho các giá trị này là portal và tài liệu của Viện Dinh dưỡng. citeturn328012search6turn551429search0turn712578search7

Ví dụ phở của Viện ghi rõ thành phần như 140 g bánh phở, 97 g thịt bò, 330 ml nước dùng cùng tổng năng lượng 352 kcal. Điều này minh họa tại sao một món chế biến không nên được gán một con số “phở = 350 kcal” universal: recipe và serving phải được version hóa. citeturn712578search7

### Seed catalog 300 món

Phần sau là **manifest tên thực phẩm đề xuất**, chưa phải bảng nutrition production. Các giá trị kcal chưa được kiểm chứng phải để `NULL`, tuyệt đối không điền bằng phỏng đoán. `(U)` = ưu tiên USDA; `(N)` = ưu tiên NIN; `(O)` = Open Food Facts/branded; `(R)` = recipe cần xác minh.

**Ngũ cốc, tinh bột và noodles — 30**

| VI | EN | State/source |
|---|---|---|
| Gạo trắng | White rice | raw/cooked, U/N |
| Gạo lứt | Brown rice | raw/cooked, U/N |
| Gạo nếp | Glutinous rice | raw/cooked, U/N |
| Cơm trắng | Cooked white rice | cooked, N/U |
| Cơm gạo lứt | Cooked brown rice | cooked, U |
| Yến mạch cán | Rolled oats | dry, U |
| Yến mạch nấu | Cooked oatmeal | cooked, U |
| Hạt quinoa | Quinoa | dry/cooked, U |
| Lúa mạch | Barley | dry/cooked, U |
| Couscous | Couscous | dry/cooked, U |
| Bánh mì trắng | White bread | prepared, U |
| Bánh mì nguyên cám | Whole-wheat bread | prepared, U |
| Bánh mì baguette | Baguette | prepared, U |
| Bánh tortilla bột mì | Flour tortilla | prepared, U |
| Bánh tortilla ngô | Corn tortilla | prepared, U |
| Bún tươi | Rice vermicelli | prepared, N |
| Bánh phở | Flat rice noodles | prepared, N |
| Miến dong | Glass noodles | dry/cooked, N |
| Mì trứng | Egg noodles | dry/cooked, U/N |
| Mì udon | Udon noodles | cooked, U |
| Mì soba | Soba noodles | cooked, U |
| Pasta spaghetti | Spaghetti | dry/cooked, U |
| Macaroni | Macaroni | dry/cooked, U |
| Khoai tây | Potato | raw/cooked, U/N |
| Khoai lang | Sweet potato | raw/cooked, U/N |
| Khoai môn | Taro | raw/cooked, U/N |
| Sắn | Cassava | raw/cooked, N/U |
| Ngô ngọt | Sweet corn | raw/cooked, U |
| Bắp rang không dầu | Air-popped popcorn | prepared, U |
| Bánh đa | Rice cracker/noodle sheet | dry, N |

**Món Việt và meal items — 30**

| VI | EN | Source/state |
|---|---|---|
| Phở bò chín | Beef pho | R/N |
| Phở gà | Chicken pho | R/N |
| Bún bò Huế | Hue beef noodle soup | R/N |
| Bún chả | Grilled pork with rice noodles | R/N |
| Bún thịt nướng | Grilled pork vermicelli | R/N |
| Bún riêu | Crab noodle soup | R/N |
| Hủ tiếu | Hu tieu noodle soup | R/N |
| Mì Quảng | Quang noodles | R/N |
| Cao lầu | Cao lau noodles | R/N |
| Cơm tấm sườn | Broken rice with pork chop | R/N |
| Cơm gà | Chicken rice | R/N |
| Cơm rang | Fried rice | R/N |
| Cháo trắng | Plain rice porridge | R/N |
| Cháo gà | Chicken congee | R/N |
| Cháo thịt bằm | Minced pork congee | R/N |
| Bánh mì trứng | Egg banh mi | R/N |
| Bánh mì thịt | Pork banh mi | R/N |
| Bánh cuốn | Steamed rice rolls | R/N |
| Bánh xèo | Vietnamese savory pancake | R/N |
| Gỏi cuốn | Fresh spring roll | R/N |
| Chả giò | Fried spring roll | R/N |
| Xôi đậu xanh | Mung bean sticky rice | R/N |
| Xôi gà | Chicken sticky rice | R/N |
| Bánh chưng | Banh chung | R/N |
| Bánh tét | Banh tet | R/N |
| Canh chua cá | Sour fish soup | R/N |
| Thịt kho trứng | Caramelized pork and egg | R/N |
| Cá kho | Braised fish | R/N |
| Gà kho gừng | Ginger braised chicken | R/N |
| Rau muống xào | Stir-fried morning glory | R/N |

**Thịt, gia cầm, trứng — 30**

| VI | EN | Source/state |
|---|---|---|
| Ức gà | Chicken breast | raw/cooked, U/N |
| Đùi gà | Chicken thigh | raw/cooked, U |
| Cánh gà | Chicken wing | raw/cooked, U |
| Gà nguyên con | Whole chicken | raw/roasted, U |
| Ức gà tây | Turkey breast | raw/cooked, U |
| Thịt bò thăn | Beef tenderloin | raw/cooked, U |
| Thịt bò nạc | Lean beef | raw/cooked, U/N |
| Thịt bò xay | Ground beef | raw/cooked, U |
| Bít tết bò | Beef steak | cooked, U |
| Thịt lợn nạc | Lean pork | raw/cooked, N/U |
| Thịt ba chỉ | Pork belly | raw/cooked, N/U |
| Thịt vai lợn | Pork shoulder | raw/cooked, U/N |
| Sườn lợn | Pork ribs | raw/cooked, U |
| Thịt lợn xay | Ground pork | raw/cooked, U/N |
| Thịt vịt | Duck meat | raw/cooked, U/N |
| Thịt ngan | Muscovy duck | raw/cooked, N |
| Thịt cừu | Lamb | raw/cooked, U |
| Thịt dê | Goat meat | raw/cooked, U/N |
| Gan bò | Beef liver | raw/cooked, U |
| Gan lợn | Pork liver | raw/cooked, N/U |
| Tim lợn | Pork heart | raw/cooked, N/U |
| Trứng gà | Chicken egg | raw/cooked, U/N |
| Lòng trắng trứng | Egg white | raw/cooked, U |
| Lòng đỏ trứng | Egg yolk | raw/cooked, U |
| Trứng vịt | Duck egg | raw/cooked, N/U |
| Trứng cút | Quail egg | raw/cooked, N/U |
| Xúc xích gà | Chicken sausage | O/U |
| Xúc xích heo | Pork sausage | O/U |
| Giăm bông | Ham | O/U |
| Thịt xông khói | Bacon | O/U |

**Cá và hải sản — 30**

| VI | EN | Source/state |
|---|---|---|
| Cá hồi | Salmon | raw/cooked, U |
| Cá ngừ | Tuna | raw/cooked, U |
| Cá thu | Mackerel | raw/cooked, U/N |
| Cá trích | Herring | raw/cooked, U |
| Cá mòi | Sardine | raw/canned, U/O |
| Cá rô phi | Tilapia | raw/cooked, U |
| Cá tuyết | Cod | raw/cooked, U |
| Cá basa | Basa fish | raw/cooked, N/U |
| Cá tra | Pangasius | raw/cooked, N |
| Cá lóc | Snakehead fish | raw/cooked, N |
| Cá chép | Carp | raw/cooked, N/U |
| Cá diêu hồng | Red tilapia | raw/cooked, N |
| Cá cơm | Anchovy | raw/dried, N/U |
| Cá nục | Scad | raw/cooked, N |
| Cá chim | Pomfret | raw/cooked, N |
| Tôm | Shrimp | raw/cooked, U/N |
| Tôm sú | Tiger prawn | raw/cooked, N |
| Tôm khô | Dried shrimp | dried, N |
| Cua biển | Crab | cooked, U/N |
| Ghẹ | Blue swimming crab | cooked, N |
| Mực ống | Squid | raw/cooked, U/N |
| Bạch tuộc | Octopus | raw/cooked, U |
| Nghêu | Clam | cooked, U/N |
| Sò | Cockle | cooked, N |
| Hàu | Oyster | raw/cooked, U/N |
| Vẹm | Mussel | cooked, U |
| Sò điệp | Scallop | raw/cooked, U |
| Lươn | Eel | raw/cooked, U/N |
| Cá ngừ đóng hộp nước | Tuna canned in water | canned, U/O |
| Cá mòi đóng hộp | Canned sardines | canned, U/O |

**Rau củ — 30**

| VI | EN | Source/state |
|---|---|---|
| Rau muống | Morning glory | raw/cooked, N |
| Cải thìa | Bok choy | raw/cooked, U/N |
| Cải xanh | Mustard greens | raw/cooked, N/U |
| Cải bó xôi | Spinach | raw/cooked, U |
| Cải xoăn | Kale | raw/cooked, U |
| Bắp cải | Cabbage | raw/cooked, U/N |
| Bắp cải tím | Red cabbage | raw/cooked, U |
| Súp lơ xanh | Broccoli | raw/cooked, U |
| Súp lơ trắng | Cauliflower | raw/cooked, U |
| Cà rốt | Carrot | raw/cooked, U/N |
| Cà chua | Tomato | raw/cooked, U/N |
| Dưa chuột | Cucumber | raw, U/N |
| Bí đỏ | Pumpkin | raw/cooked, U/N |
| Bí xanh | Winter melon | raw/cooked, N |
| Bí ngòi | Zucchini | raw/cooked, U |
| Mướp | Luffa gourd | raw/cooked, N |
| Khổ qua | Bitter melon | raw/cooked, N/U |
| Cà tím | Eggplant | raw/cooked, U/N |
| Đậu bắp | Okra | raw/cooked, U/N |
| Đậu cô ve | Green beans | raw/cooked, U/N |
| Giá đỗ | Bean sprouts | raw/cooked, N/U |
| Rau ngót | Sweet leaf | raw/cooked, N |
| Rau dền | Amaranth greens | raw/cooked, N |
| Xà lách | Lettuce | raw, U/N |
| Cần tây | Celery | raw/cooked, U |
| Hành tây | Onion | raw/cooked, U/N |
| Hành lá | Spring onion | raw, U/N |
| Tỏi | Garlic | raw, U/N |
| Nấm rơm | Straw mushroom | raw/cooked, N |
| Nấm hương | Shiitake mushroom | raw/dried/cooked, U/N |

**Trái cây — 30**

| VI | EN | Source/state |
|---|---|---|
| Chuối | Banana | raw, U/N |
| Táo | Apple | raw, U |
| Cam | Orange | raw, U/N |
| Quýt | Mandarin | raw, U/N |
| Bưởi | Pomelo | raw, N/U |
| Chanh | Lime | raw, U/N |
| Xoài | Mango | raw, U/N |
| Đu đủ | Papaya | raw, U/N |
| Dứa | Pineapple | raw, U/N |
| Dưa hấu | Watermelon | raw, U/N |
| Dưa lưới | Cantaloupe | raw, U |
| Thanh long | Dragon fruit | raw, N/U |
| Ổi | Guava | raw, U/N |
| Lê | Pear | raw, U |
| Nho | Grapes | raw, U |
| Dâu tây | Strawberry | raw, U |
| Việt quất | Blueberry | raw, U |
| Mâm xôi | Raspberry | raw, U |
| Kiwi | Kiwi fruit | raw, U |
| Đào | Peach | raw, U |
| Mận | Plum | raw, U/N |
| Anh đào | Cherry | raw, U |
| Bơ | Avocado | raw, U/N |
| Chôm chôm | Rambutan | raw, N/U |
| Nhãn | Longan | raw, N/U |
| Vải | Lychee | raw, N/U |
| Măng cụt | Mangosteen | raw, N/U |
| Sầu riêng | Durian | raw, N/U |
| Dừa non | Young coconut meat | raw, N/U |
| Hồng | Persimmon | raw, U/N |

**Đậu, hạt, tofu — 30**

| VI | EN | Source/state |
|---|---|---|
| Đậu phụ | Tofu | prepared, U/N |
| Đậu phụ non | Silken tofu | prepared, U |
| Đậu nành | Soybeans | dry/cooked, U/N |
| Edamame | Edamame | cooked, U |
| Đậu xanh | Mung beans | dry/cooked, U/N |
| Đậu đỏ | Adzuki beans | dry/cooked, U/N |
| Đậu đen | Black beans | dry/cooked, U/N |
| Đậu trắng | White beans | dry/cooked, U |
| Đậu kidney | Kidney beans | dry/cooked, U |
| Đậu gà | Chickpeas | dry/cooked, U |
| Đậu lăng | Lentils | dry/cooked, U |
| Đậu Hà Lan | Green peas | raw/cooked, U |
| Lạc | Peanuts | raw/roasted, U/N |
| Bơ đậu phộng | Peanut butter | prepared, U/O |
| Hạnh nhân | Almonds | raw/roasted, U |
| Hạt điều | Cashews | raw/roasted, U/N |
| Óc chó | Walnuts | raw, U |
| Hạt dẻ cười | Pistachios | raw/roasted, U |
| Hạt macadamia | Macadamia nuts | raw, U |
| Hạt hướng dương | Sunflower seeds | dry, U |
| Hạt bí | Pumpkin seeds | dry, U |
| Vừng trắng | White sesame | dry, N/U |
| Vừng đen | Black sesame | dry, N/U |
| Hạt chia | Chia seeds | dry, U |
| Hạt lanh | Flax seeds | dry, U |
| Hạt gai dầu | Hemp seeds | dry, U |
| Tempeh | Tempeh | prepared, U |
| Natto | Natto | prepared, U |
| Sữa đậu nành không đường | Unsweetened soy milk | liquid, U/O |
| Protein đậu Hà Lan | Pea protein | powder, O |

**Sữa và đồ uống — 30**

| VI | EN | Source/state |
|---|---|---|
| Sữa bò tươi | Fresh cow milk | liquid, N/U |
| Sữa nguyên kem | Whole milk | liquid, U |
| Sữa ít béo | Low-fat milk | liquid, U |
| Sữa tách béo | Skim milk | liquid, U |
| Sữa đặc có đường | Sweetened condensed milk | liquid, N/O |
| Sữa chua không đường | Plain yogurt | prepared, U/N |
| Greek yogurt | Greek yogurt | prepared, U/O |
| Phô mai cheddar | Cheddar cheese | prepared, U |
| Phô mai mozzarella | Mozzarella | prepared, U |
| Cottage cheese | Cottage cheese | prepared, U |
| Kem tươi | Heavy cream | liquid, U |
| Sữa yến mạch | Oat milk | liquid, O/U |
| Sữa hạnh nhân | Almond milk | liquid, O/U |
| Nước lọc | Water | liquid, U |
| Nước dừa | Coconut water | liquid, U/N |
| Cà phê đen | Black coffee | brewed, U |
| Espresso | Espresso | brewed, U |
| Americano | Americano | R |
| Cappuccino | Cappuccino | R |
| Latte | Latte | R |
| Cà phê sữa đá | Vietnamese iced coffee | R/N |
| Trà xanh | Green tea | brewed, U |
| Trà đen | Black tea | brewed, U |
| Trà sữa | Milk tea | R/O |
| Nước cam | Orange juice | liquid, U/O |
| Nước táo | Apple juice | liquid, U/O |
| Cola | Cola soft drink | branded/O |
| Soda không đường | Diet soda | branded/O |
| Nước tăng lực | Energy drink | branded/O |
| Chocolate nóng | Hot chocolate | R/O |

**Dầu, sốt và gia vị — 30**

| VI | EN | Source/state |
|---|---|---|
| Dầu ô liu | Olive oil | U |
| Dầu hướng dương | Sunflower oil | U |
| Dầu cải | Canola oil | U |
| Dầu đậu nành | Soybean oil | U/N |
| Dầu mè | Sesame oil | U/N |
| Dầu dừa | Coconut oil | U/N |
| Bơ | Butter | U |
| Margarine | Margarine | U/O |
| Mayonnaise | Mayonnaise | U/O |
| Ketchup | Ketchup | U/O |
| Mustard | Mustard | U/O |
| Nước tương | Soy sauce | U/N/O |
| Nước mắm | Fish sauce | N/O |
| Tương ớt | Chili sauce | N/O |
| Tương đen | Hoisin sauce | O/U |
| Sốt BBQ | BBQ sauce | O/U |
| Sốt Caesar | Caesar dressing | O/U |
| Sốt mè rang | Sesame dressing | O |
| Pesto | Pesto | U/O |
| Tahini | Tahini | U |
| Mật ong | Honey | U/N |
| Đường trắng | White sugar | U/N |
| Đường nâu | Brown sugar | U |
| Đường phèn | Rock sugar | N |
| Siro maple | Maple syrup | U |
| Muối | Salt | U/N |
| Tiêu đen | Black pepper | U/N |
| Ớt tươi | Chili pepper | U/N |
| Gừng | Ginger | U/N |
| Sả | Lemongrass | N/U |

**Bakery, snack và dessert — 30**

| VI | EN | Source/state |
|---|---|---|
| Croissant | Croissant | U/O |
| Bagel | Bagel | U/O |
| Muffin việt quất | Blueberry muffin | U/O |
| Donut | Doughnut | U/O |
| Chocolate cake | Chocolate cake | U/O |
| Cheesecake | Cheesecake | U/O |
| Brownie | Brownie | U/O |
| Cookie chocolate chip | Chocolate chip cookie | U/O |
| Cracker | Crackers | U/O |
| Potato chips | Potato chips | U/O |
| Tortilla chips | Tortilla chips | U/O |
| Granola | Granola | U/O |
| Granola bar | Granola bar | O |
| Chocolate đen | Dark chocolate | U/O |
| Chocolate sữa | Milk chocolate | U/O |
| Kem vanilla | Vanilla ice cream | U/O |
| Kem chocolate | Chocolate ice cream | U/O |
| Pudding | Pudding | U/O |
| Bánh flan | Crème caramel | R/N |
| Chè đậu xanh | Mung bean sweet soup | R/N |
| Chè đậu đen | Black bean sweet soup | R/N |
| Chè bưởi | Pomelo sweet soup | R/N |
| Chè ba màu | Three-color dessert | R/N |
| Bánh da lợn | Steamed layer cake | R/N |
| Bánh bò | Vietnamese honeycomb cake | R/N |
| Bánh chuối | Banana cake | R/N |
| Mochi | Mochi | U/O |
| Pretzel | Pretzel | U/O |
| Trail mix | Trail mix | U/O |
| Popcorn caramel | Caramel popcorn | U/O |

Đây là **300 candidate records chính xác về phạm vi catalog**, nhưng các dòng chưa được xác minh numeric phải đi vào database với `verification_status = NEEDS_VERIFICATION`. Production launch chỉ publish record có kcal source-backed.

### Pipeline seed production

```text
catalog_candidates.csv
        ↓
source resolver
        ↓
USDA FDC / licensed NIN / OFF
        ↓
manual match review
        ↓
portion review
        ↓
nutrition QA
        ↓
VERIFIED
        ↓
production seed
```

Mỗi candidate nên có ít nhất một reviewer xác nhận state. “Chicken breast raw” không được map nhầm “chicken breast roasted”; “rice uncooked” không được dùng value cho “rice cooked”.

## Kiến trúc Next.js, Node.js và PostgreSQL

### Stack đề xuất

Tại ngày 28/12/2026, tài liệu Next.js hiện mô tả App Router là router mới dùng Server Components/Server Functions; tài liệu API hiện thể hiện nhánh Next.js 16.x. Node.js 26 “Lithium” đang là LTS, trong khi Node 27 vẫn Alpha. Vì vậy baseline hợp lý cho production hiện tại là **Next.js 16.x + Node.js 26 LTS + PostgreSQL**, với versions pinned trong lockfile/container thay vì dùng `latest`. citeturn634429search0turn634429search2turn634429search4

Kiến trúc:

```text
Browser
  │
  ├─ Next.js App Router
  │    ├─ Server Components
  │    ├─ Client calculator state
  │    ├─ Route Handlers
  │    └─ Server Actions where appropriate
  │
  ├─ Node.js domain layer
  │    ├─ nutrition engine
  │    ├─ humor engine
  │    ├─ meal scheduler
  │    ├─ source import jobs
  │    └─ auth
  │
  └─ PostgreSQL
       ├─ catalog
       ├─ portions
       ├─ provenance
       ├─ users
       ├─ meals
       ├─ schedules
       └─ audit/version snapshots
```

Không cần microservices cho MVP.

### Schema lõi

```sql
CREATE TYPE verification_status AS ENUM (
  'VERIFIED_PRIMARY',
  'VERIFIED_SECONDARY',
  'BRAND_LABEL',
  'COMMUNITY_UNVERIFIED',
  'INTERNAL_RECIPE',
  'NEEDS_VERIFICATION',
  'RETIRED'
);

CREATE TYPE basis_type AS ENUM (
  'PER_100_G',
  'PER_100_ML',
  'PER_SERVING'
);

CREATE TABLE nutrition_sources (
  id uuid PRIMARY KEY,
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  license_name text,
  attribution_text text,
  source_url text,
  release_version text,
  retrieved_at timestamptz NOT NULL
);

CREATE TABLE foods (
  id uuid PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name_vi text NOT NULL,
  name_en text NOT NULL,
  category text NOT NULL,

  food_state text NOT NULL,
  edible_portion boolean NOT NULL DEFAULT true,

  source_id uuid NOT NULL REFERENCES nutrition_sources(id),
  source_food_id text,

  verification verification_status NOT NULL,
  active boolean NOT NULL DEFAULT true,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE food_energy (
  id uuid PRIMARY KEY,
  food_id uuid NOT NULL REFERENCES foods(id),
  basis basis_type NOT NULL,

  kcal numeric(12,4) NOT NULL CHECK (kcal >= 0),

  basis_amount numeric(12,4) NOT NULL,
  basis_unit text NOT NULL CHECK (basis_unit IN ('g','ml','serving')),

  source_version text,
  valid_from timestamptz,
  valid_to timestamptz,

  UNIQUE(food_id, basis, valid_from)
);

CREATE TABLE food_portions (
  id uuid PRIMARY KEY,
  food_id uuid NOT NULL REFERENCES foods(id),

  label_vi text NOT NULL,
  label_en text NOT NULL,

  quantity numeric(10,4) NOT NULL DEFAULT 1,
  unit_code text NOT NULL,

  gram_weight numeric(12,4),
  ml_volume numeric(12,4),

  source_id uuid REFERENCES nutrition_sources(id),
  verified boolean NOT NULL DEFAULT false,

  CHECK (
    gram_weight IS NOT NULL
    OR ml_volume IS NOT NULL
  )
);
```

### User, meal và lịch

```sql
CREATE TABLE users (
  id uuid PRIMARY KEY,
  email text UNIQUE NOT NULL,
  locale text NOT NULL DEFAULT 'vi',
  timezone text NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  humor_enabled boolean NOT NULL DEFAULT true,
  humor_intensity smallint NOT NULL DEFAULT 5
    CHECK (humor_intensity BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE meals (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id),
  name text,
  meal_type text,
  eaten_at timestamptz,

  total_kcal_snapshot numeric(12,4) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE meal_items (
  id uuid PRIMARY KEY,
  meal_id uuid NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  food_id uuid NOT NULL REFERENCES foods(id),

  amount numeric(12,4) NOT NULL CHECK (amount > 0),
  unit_code text NOT NULL,

  grams_snapshot numeric(12,4),
  ml_snapshot numeric(12,4),

  kcal_density_snapshot numeric(12,4) NOT NULL,
  kcal_snapshot numeric(12,4) NOT NULL,

  source_code_snapshot text NOT NULL,
  source_food_id_snapshot text,
  source_version_snapshot text
);

CREATE TABLE meal_templates (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE scheduled_meals (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id),
  template_id uuid REFERENCES meal_templates(id),

  local_date date NOT NULL,
  local_time time,
  timezone text NOT NULL,

  occurrence_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

Snapshot rất quan trọng vì FDC và branded product data có thể được cập nhật theo release; bữa user ăn tháng trước không nên âm thầm đổi kcal khi catalog refresh. USDA xác nhận các data type có chu kỳ cập nhật khác nhau, gồm monthly cho branded foods và periodic releases cho Foundation/FNDDS. citeturn328012search3

### Tính kcal

Với record per 100 g:

```ts
export function kcalFromGrams(
  grams: number,
  kcalPer100g: number
): number {
  if (!Number.isFinite(grams) || grams < 0) {
    throw new Error("INVALID_GRAMS");
  }

  if (!Number.isFinite(kcalPer100g) || kcalPer100g < 0) {
    throw new Error("INVALID_ENERGY_VALUE");
  }

  return (grams * kcalPer100g) / 100;
}
```

Với ml:

```ts
export function kcalFromMl(
  ml: number,
  kcalPer100ml: number
): number {
  return (ml * kcalPer100ml) / 100;
}
```

Không bao giờ mặc định:

```ts
1 ml === 1 g
```

trừ khi source của food định nghĩa conversion/density tương ứng.

Household portion:

```ts
type Portion = {
  gramWeight?: number;
  mlVolume?: number;
};

function calculatePortionKcal(
  quantity: number,
  portion: Portion,
  energy: {
    kcalPer100g?: number;
    kcalPer100ml?: number;
  }
): number {
  if (
    portion.gramWeight != null &&
    energy.kcalPer100g != null
  ) {
    return quantity *
      portion.gramWeight *
      energy.kcalPer100g / 100;
  }

  if (
    portion.mlVolume != null &&
    energy.kcalPer100ml != null
  ) {
    return quantity *
      portion.mlVolume *
      energy.kcalPer100ml / 100;
  }

  throw new Error("NO_VERIFIED_CONVERSION_PATH");
}
```

Công thức USDA cho nutrient per portion cũng sử dụng value-per-100g nhân gram weight rồi chia 100. citeturn712578search0

### Rounding

Lưu và cộng bằng precision cao:

```text
item raw:
123.427 kcal

another:
81.729 kcal

sum raw:
205.156 kcal

UI:
205 kcal
```

Không:

```text
round each item
123 + 82 = 205
```

nếu cần giữ data export chính xác.

Quy tắc UI đề xuất:

```text
>= 1 kcal  → Math.round()
0 < x < 1 → "<1 kcal"
0         → "0 kcal"
```

Export/API có thể trả `kcalExact`.

### API

```text
GET    /api/foods
GET    /api/foods/:slug
GET    /api/categories
POST   /api/calculate

POST   /api/meals
GET    /api/meals/:id
PATCH  /api/meals/:id
DELETE /api/meals/:id

POST   /api/templates
GET    /api/templates

GET    /api/calendar?from=&to=
POST   /api/schedules
PATCH  /api/schedules/:id

GET    /api/user/preferences
PATCH  /api/user/preferences
```

Example calculate request:

```json
{
  "items": [
    {
      "foodId": "uuid",
      "amount": 1,
      "portionId": "uuid"
    },
    {
      "foodId": "uuid",
      "amount": 150,
      "unit": "g"
    }
  ],
  "mealContext": "DINNER"
}
```

Server phải tự lấy energy values; không tin calorie density do client gửi.

### Humor engine

```ts
type HumorContext =
  | "NO_GOAL"
  | "BELOW_REFERENCE"
  | "AROUND_REFERENCE"
  | "ABOVE_REFERENCE";

type MealTraits = {
  itemCount: number;
  hasSauce: boolean;
  hasDrink: boolean;
  mealType?: "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
};

export function getHumorKey(input: {
  enabled: boolean;
  intensity: number;
  context: HumorContext;
  traits: MealTraits;
}) {
  if (!input.enabled) return "humor.off";

  if (input.traits.hasSauce && input.intensity >= 5) {
    return `sauce.${input.context}.${input.intensity}`;
  }

  if (input.traits.itemCount >= 8) {
    return `large_selection.${input.context}.${input.intensity}`;
  }

  return `default.${input.context}.${input.intensity}`;
}
```

Copy không nên hard-code trong logic:

```json
{
  "sauce.NO_GOAL.6": {
    "vi": "Nước sốt vừa bước vào và thay đổi cốt truyện.",
    "en": "The sauce just entered and changed the plot."
  }
}
```

### i18n

Routes:

```text
/vi
/vi/foods/chuoi
/en
/en/foods/banana
```

Internal food ID không phụ thuộc locale.

```ts
type LocalizedFood = {
  id: string;
  slug: string;
  names: {
    vi: string;
    en: string;
  };
};
```

Không dịch machine-generated raw USDA name trực tiếp lên UI production. Tạo curated canonical name EN và VI, giữ raw source description để audit.

### Search

PostgreSQL MVP có thể dùng:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX foods_name_vi_trgm
ON foods USING gin (name_vi gin_trgm_ops);

CREATE INDEX foods_name_en_trgm
ON foods USING gin (name_en gin_trgm_ops);
```

Search normalization cần xử lý tiếng Việt không dấu:

```text
"ức gà"
"uc ga"
"chicken breast"
```

về cùng candidate set.

### Security

PostgreSQL hỗ trợ Row-Level Security để giới hạn row theo user khi cần; khi RLS bật mà không có policy, PostgreSQL áp dụng default-deny cho normal row access. citeturn634429search7

Tuy nhiên, nếu backend là server-only service account, vẫn cần authorization tại domain layer; RLS là defense-in-depth, không phải thay thế toàn bộ auth.

Session cookie:

```text
HttpOnly
Secure
SameSite=Lax
rotating session token
CSRF protection for mutation paths
```

Rate-limit login, password reset, search-abuse và share endpoints. USDA API key chỉ tồn tại server-side; USDA nói rõ exposed keys có thể bị deactivated. citeturn328012search0

### Privacy

Việt Nam hiện đã có **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15**, có hiệu lực từ 1/1/2026, cùng Nghị định 356/2025/NĐ-CP hướng dẫn thi hành. Do sản phẩm có thể lưu email, meal history, preferences và potentially health-related goals, privacy review phải là task launch-blocking, không phải “để sau”. citeturn634429search8turn634429search10

Thiết kế data minimization:

```text
Guest calculator:
no account
no meal history required

Registered:
email
locale
timezone
humor preference

Optional only:
calorie target
weight-related goal
profile metadata
```

Không thu cân nặng, giới tính, chiều cao hoặc medical history nếu feature không cần.

## PRD, MVP, roadmap, SEO, testing, chi phí và backlog

### PRD cô đọng

**Problem:** calorie calculators hiện thường giống spreadsheet hoặc diet diary, khiến casual user phải search/log quá nhiều trước khi nhận value.

**Product promise:** người dùng có thể build một plate bằng card trong vài giây, đổi khẩu phần và thấy total calories tức thì cùng commentary có personality.

**North-star behavior đề xuất:**

```text
successful_calculation =
session with >= 2 selected foods
AND total displayed
AND no calculator error
```

Metric phụ:

```text
time_to_first_food
time_to_total
food_search_zero_result_rate
portion_change_rate
save_meal_conversion
returning_calculator_users
humor_disable_rate
share_result_rate
nutrition_source_view_rate
```

Humor disable rate không nên được xem là thất bại cá nhân hóa; nếu nhiều user tắt humor thì copy cần review.

### MVP

MVP nên gồm:

| Area | MVP |
|---|---|
| Catalog | 300 verified records |
| Languages | VI + EN |
| Calculator | card select, quantity, portions |
| Total | instant kcal |
| Humor | 10 intensity levels |
| No-joke | yes |
| Search | VI, EN, không dấu |
| Categories | yes |
| Guest | full calculator |
| Auth | email/OAuth |
| Saved meal | yes |
| Meal template | yes |
| Calendar | basic date scheduling |
| Provenance | source visible |
| Share | image/link summary |
| Admin | source verification UI |
| SEO | public food pages |
| Accessibility | WCAG 2.2 AA target |

Không cần MVP: AI photo recognition, wearable sync, full micronutrients, social feed, barcode crowdsourcing, body-weight prediction, fasting tracker.

### Roadmap

**Phase MVP:** 300 foods, calculator, humor, auth, saved meals, schedule.

**Phase Growth:** 1.000–2.000 foods, barcode via source-compliant OFF integration, richer Vietnamese recipes, share cards, favorites, recent items, “repeat yesterday”, PWA.

**Phase Nutrition:** macros, fibre, sodium and selected micronutrients; giữ kcal là hero nhưng không phải toàn bộ story.

**Phase Intelligence:** meal autocomplete, natural-language logging, photo assist nhưng luôn yêu cầu user confirm item/portion.

**Phase Ecosystem:** recipe builder, household planning, grocery export, public API.

### SEO

Mỗi verified food có page:

```text
/vi/thuc-pham/chuoi
/en/food/banana
```

Content:

```text
Tên / Name
state
kcal per 100g
common portions
source
last verified date
related foods
```

Không tự generate hàng nghìn thin pages từ community records chưa verified.

Next.js App Router hỗ trợ server rendering và full-stack patterns phù hợp để kết hợp calculator interactive với indexable public food pages. citeturn634429search0turn634429search1

### Performance

Homepage payload không nên tải 300 ảnh full-size. Load initial category subset, search server-side hoặc index lightweight catalog JSON.

Mục tiêu sản phẩm đề xuất:

```text
LCP < 2.5 s p75
calculator reaction < 50 ms local
search response < 250 ms p95 backend
API error < 0.5%
```

Calculator calculation nên chạy client-side từ dữ liệu record đã chọn để phản hồi tức thì, nhưng khi Save Meal, server recompute từ canonical DB.

### Test matrix

| Test | Ví dụ |
|---|---|
| Unit formula | 150 g × 200 kcal/100g = 300 |
| Portion | 2 slices × verified grams |
| Rounding | sum raw before round |
| Source version | old meal remains unchanged |
| Localization | vi/en parity |
| Search | “uc ga” → “Ức gà” |
| Authorization | user A cannot fetch B meal |
| Timezone | DST scheduling |
| Humor | banned phrases never emitted |
| Accessibility | keyboard-only complete flow |
| Data QA | raw ≠ cooked accidental mapping |
| API | negative amount rejected |
| Overflow | giant values bounded |
| OFF record | unverified displayed distinctly |

### Humor safety test

Tạo một deny-list semantic, không chỉ keyword:

```text
fat
skinny
lazy
pig
disgusting
guilty
cheat
earn your food
burn this off
you failed
you were good today
```

Bản Việt tương ứng:

```text
béo
mập
tham ăn
lười
ăn như heo
tội lỗi
ăn gian
phải tập để đốt
thất bại
hôm nay ngoan
```

QA nên review bằng scenario, vì copy châm biếm có thể trở nên xúc phạm dù không chứa từ khóa cấm.

### Edge cases

| Edge case | Hành vi |
|---|---|
| 0 g | cho phép trong editor nhưng bỏ khỏi total |
| negative amount | reject |
| 999999 g | max input guard |
| 1/3 cup | decimal quantity |
| raw/cooked ambiguity | bắt chọn state |
| food không có portion | chỉ g/ml |
| recipe thay đổi | create new version |
| source record removed | historical meals preserved |
| kcal unavailable | không estimate silently |
| two sources conflict | choose curated primary + show provenance |
| ml item chỉ có per100g | không convert nếu thiếu density |
| timezone changed | future schedules recalc consciously |
| user disables humor | neutral copy everywhere |
| no goal | không hiển thị over/under |
| guest refresh | localStorage plate optional |
| alcohol | tính năng lượng nhưng không gọi “healthy” |
| branded serving changed | version record |

### Acceptance criteria

Calculator đạt nghiệm thu khi:

```text
Given a verified food with kcal/100g
When user selects 150 g
Then displayed kcal equals canonical calculation ± rounding display rule.

Given a verified household portion
When user selects 2 portions
Then grams derive only from that food's portion record.

Given humor disabled
Then no humorous copy appears in calculator, share view or saved meal.

Given user has no calorie goal
Then UI never labels total as under/over target.

Given a historical meal
When food source data is updated
Then historical kcal remains unchanged.

Given locale=vi
Then every product-facing field has Vietnamese text,
and source/raw technical data remains auditable.

Given an unverified food
Then it cannot appear in production default search
unless explicitly labeled experimental/community.
```

### Admin/data QA backlog

Data admin là một feature bắt buộc nếu muốn scale catalog:

```text
candidate match queue
source record comparison
raw/cooked flag
portion editor
duplicate detector
VI/EN name editor
source release tracker
verification workflow
retire/replace
audit history
```

### Deployment

Một MVP hợp lý:

```text
Vercel
  Next.js application

Neon or Supabase
  managed PostgreSQL

Object storage
  mascot assets / share images

Scheduled job
  source refresh / QA queue
```

Vercel Pro hiện được mô tả ở mức $20/tháng cho team platform fee với $20 usage credit và usage bổ sung theo mức dùng. citeturn384199search1turn384199search21

Neon hiện có free tier và paid usage-based plans; tài liệu December 2026 nêu Free plan gồm 100 CU-hours/project và 1 GB Postgres storage/project. citeturn229781search0turn229781search2

Supabase là lựa chọn thay thế nếu muốn bundled Auth/Storage; tài liệu hiện nêu Pro database-only project khoảng $25/tháng trước usage bổ sung. citeturn229781search11

Budget thực tế đề xuất:

| Stage | Infra/tháng, chưa tính nhân sự |
|---|---:|
| Development | $0–30 |
| Public MVP nhỏ | khoảng $25–75 |
| Early traction | khoảng $75–250 |
| Traffic lớn | usage-dependent |

Các con số sau mức base là **planning envelope**, không phải quote của provider; phải bật spend limit và alert.

### Backlog triển khai ưu tiên

| Priority | Epic | Kết quả |
|---|---|---|
| P0 | Nutrition schema | provenance đúng |
| P0 | Seed importer | 300 verified foods |
| P0 | Calculator engine | kcal chính xác |
| P0 | Portion engine | g/ml/piece/cup |
| P0 | Food cards | core interaction |
| P0 | Humor engine | identity |
| P0 | VI/EN | launch bilingual |
| P0 | No-joke mode | safety |
| P0 | Auth | saved meals |
| P0 | Meal snapshots | history stability |
| P0 | Privacy | launch compliance |
| P1 | Calendar | planning |
| P1 | Favorites/recent | faster logging |
| P1 | Share cards | acquisition |
| P1 | SEO food pages | organic discovery |
| P1 | Admin verification | data scaling |
| P2 | Barcode | packaged foods |
| P2 | Macro data | richer nutrition |
| P2 | PWA | mobile retention |
| P3 | Photo logging | convenience |
| P3 | AI text logging | convenience |

### Definition of “300 foods complete”

Không nên định nghĩa:

```text
300 rows exist in database
```

Mà:

```text
>=300 active foods
AND 100% bilingual canonical names
AND 100% category
AND 100% state
AND 100% source provenance
AND 100% energy basis
AND 100% verified kcal
AND >=80% have one useful household portion
AND 0 duplicate raw/cooked collisions
AND 0 NEEDS_VERIFICATION exposed by default
```

### Kiến trúc sản phẩm cuối cùng

Cốt lõi có thể tóm lại như sau:

```text
TRUSTED FOOD DATA
        ↓
FAST CARD CALCULATOR
        ↓
CONTEXT ENGINE
        ↓
SAFE HUMOR PERSONALITY
        ↓
SAVE / PLAN / RETURN
```

Điểm khác biệt không nằm ở việc “nói câu hài sau khi tính kcal”. Nó nằm ở việc toàn bộ product language được thiết kế quanh nguyên tắc **“math without moral judgment”**: calculator nghiêm túc về số liệu, nhưng character không nghiêm trọng hóa việc ăn.

Nếu làm đúng, user không nhớ sản phẩm vì nó nói “612 kcal”. Họ nhớ vì nó nói:

> **VI:** “612 kcal. Kalo đã làm toán. Phần còn lại của bữa ăn không cần một phiên tòa.”
>
> **EN:** “612 kcal. Kalo did the math. The rest of the meal does not require a trial.”

Đó là personality đủ khác biệt để trở thành moat về brand trong khi nutrition engine, provenance, portion system và snapshot architecture giữ cho sản phẩm đủ đáng tin cậy để dùng thật.