---
title: "수집한 상품 데이터를 MySQL과 엑셀로 저장하기"
description: "파란 줄노트가 지금 몇 권 남았는지 확인해 달라는 요청하고 어제보다 몇 권 줄었는지 확인해 달라는 요청은 작업할 내용이 좀 다르다."
date: "2026-12-19 01:16:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 10
diagram:
  src: /assets/images/scraping/scraping-static-10-mysql-excel.svg
  alt: "파란 줄노트 재고는 8권에서 5권으로 줄고 검은 줄노트는 7권 그대로다. 두 상품을 이틀 동안 수집하면 네 건이 된다."
  notes:
    - label: "수집일"
      text: "상품번호가 같아도 수집한 날짜가 다르면 한 건씩 넣는다."
    - label: "재고"
      text: "검은 줄노트가 계속 7권이라는 것도 이틀 치 기록이 있어야 알 수 있다."
---

지금은 8권 남아 있다. 이건 앞에서 받은 JSON 파일만 열어 봐도 확인이 된다. 근데 어제 몇 권 있었는지는 이 파일에 없다. 매일 같은 주소에서 내려받아 같은 파일명으로 덮어쓰고 있었다면 오늘부터 따로 보관해 놔야 내일 비교가 가능하다.

내가 작업했던 상품 조회 건들 중에는 마케터가 필요할 때 직접 수집을 돌려서 엑셀로 내려받는 경우도 있었고, 수집한 결과를 MySQL에 넣어 두는 경우도 있었다. 여기서는 줄노트 두 개를 가지고 양쪽에 한 번씩 넣어 보려고 한다.

## 오늘 수집한 상품을 내일 또 넣으면?

Kapship 문구점에서 하루에 한 번 줄노트 재고를 확인한다고 하자. 첫날하고 그다음 날 재고는 설명하기 편하게 임의로 정했다.

| 상품 ID | 첫날 | 다음 날 |
| --- | ---: | ---: |
| NOTE-BLUE-01 | 8 | 5 |
| NOTE-BLACK-01 | 7 | 7 |

상품 ID만 기본 키로 잡으면 첫날 파란 줄노트를 한 번 넣고 다음 날 또 넣을 때 중복 에러가 난다. 그렇다고 기존 재고를 5로 업데이트하면 어제 8권이었다는 내용은 없어진다.

그래서 이번엔 수집일하고 상품 ID를 묶어서 기본 키로 잡았다. 아래는 테스트용 DB를 선택한 상태에서 같은 연결로 쭉 실행하면 된다. 실습에 쓴 건 임시 테이블이라 접속을 끊으면 없어진다. 다음 날 다시 조회하려면 일반 테이블에 저장해 둬야 한다.

```sql
CREATE TEMPORARY TABLE demo_note_stock (
    collected_on DATE NOT NULL,
    product_id VARCHAR(40) NOT NULL,
    stock INT UNSIGNED NOT NULL,
    PRIMARY KEY (collected_on, product_id)
);

INSERT INTO demo_note_stock VALUES
    ('2026-03-01', 'NOTE-BLUE-01', 8),
    ('2026-03-01', 'NOTE-BLACK-01', 7),
    ('2026-03-02', 'NOTE-BLUE-01', 5),
    ('2026-03-02', 'NOTE-BLACK-01', 7);

SELECT product_id, collected_on, stock
FROM demo_note_stock
ORDER BY product_id, collected_on;
```

상품은 두 개인데 조회해 보면 네 줄이 나온다. 검은 줄노트는 어제도 7권이고 오늘도 7권이다. 그대로라고 오늘 걸 안 넣으면 나중에 이 상품은 오늘 수집을 했는지 안 했는지 알기 어렵다.

{% include tech-diagram.html diagram=page.diagram %}

## 엑셀에는 어떻게 넣을까?

이번에는 첫날 받은 `products.json`에 있는 값으로 엑셀 파일을 만들어 보자. 여기서는 문구점 서버를 꺼도 된다. 새 폴더에 `products.json`만 복사해 놓고 `python -m pip install openpyxl`로 라이브러리를 설치한 다음 해당 폴더에서 아래 소스를 실행하면 된다.

```python
import json
from pathlib import Path

from openpyxl import Workbook

items = json.loads(Path("products.json").read_text(encoding="utf-8"))["items"]
book = Workbook()
sheet = book.active
sheet.title = "줄노트"
sheet.append(["상품 ID", "상품명", "판매가", "재고"])

for item in items:
    sheet.append([item["id"], item["name"], item["price"], item["stock"]])
    sheet.cell(sheet.max_row, 3).number_format = '#,##0"원"'
    sheet.cell(sheet.max_row, 4).number_format = '0"권"'

sheet.column_dimensions["A"].width = 22
sheet.column_dimensions["B"].width = 18
sheet.column_dimensions["C"].width = 14
with open("notes-20260301.xlsx", "xb") as file:
    book.save(file)
```

같은 이름으로 파일이 있으면 에러가 나게 해 놨다. 다시 돌릴 때는 파일명을 바꿔 주면 된다.

파일을 열어 보면 재고는 8권하고 7권으로 나온다. 여기서 `D4` 셀에 `=SUM(D2:D3)`을 입력하면 15가 나온다. 파이썬에서 숫자 뒤에 권을 붙여 문자로 넣었으면 이 두 셀을 합산할 수가 없다. 그래서 숫자는 그대로 넣고 엑셀에서 보이는 형식만 바꿨다.

## 그럼 파란 줄노트가 세 권 팔린 건가?

재고가 8권에서 5권으로 줄었다. 그 사이에 반품이 들어왔는지, 재고를 추가로 채웠는지, 관리자가 수량을 수정했는지는 수집한 값만 봐서는 알 수 없다. 그래서 마케터가 판매 수량을 요청했다면 이 파일의 재고 차이를 가지고 판매 수량이라고 적어서 전달할 수는 없다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[MySQL 임시 테이블 만들기](https://dev.mysql.com/doc/refman/8.4/en/create-temporary-table.html)

[openpyxl로 엑셀 파일 만들고 저장하기](https://openpyxl.readthedocs.io/en/stable/tutorial.html)

[openpyxl에서 셀에 숫자 표시 형식 적용하기](https://openpyxl.readthedocs.io/en/stable/styles.html#using-number-formats)
