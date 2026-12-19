---
title: "상품 피드의 파일 형식"
description: "광고주한테 받은 CSV 파일을 엑셀로 열었을 때는 멀쩡한데 소스에서 읽어 보면 간혹가다 가격 쪽에 상품명이 들어가 있다."
date: "2026-12-19 00:13:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Feeds
series_order: 3
diagram:
  src: /assets/images/feeds/feeds-03-formats.svg
  alt: "큰따옴표 안의 쉼표까지 잘라 버리면 네 칸이고 CSV로 읽으면 세 칸이다."
  notes:
    - label: "세 번째 칸"
      text: "쉼표로 잘랐더니 가격 자리에 상품명의 뒷부분이 들어왔다."
    - label: "원본 한 줄"
      text: "따옴표를 처리해서 읽으면 파란 줄노트, A5가 상품명 한 칸에 들어간다."
---

Kapship에서 파란 줄노트를 12,000원에 판매하고 있다. 옵션 코드, 상품명, 가격만 따로 빼서 CSV 파일로 만들면 아래와 같다.

```csv
sku,name,price
NOTE-BLUE-01,파란 줄노트,12000
```

CSV는 쉼표로 각 항목을 구분한다. 그래서 한 줄씩 읽어다가 쉼표 기준으로 잘라서 첫 번째 값은 옵션 코드, 두 번째 값은 상품명, 세 번째 값은 가격으로 사용하면 일단 위 상품은 정상적으로 처리가 된다.

## 상품명에 쉼표가 들어가면?

상품명만 봐도 사이즈를 알 수 있게끔 뒤에 A5를 추가했다. 변경된 상품명은 `파란 줄노트, A5`다.

```csv
NOTE-BLUE-01,"파란 줄노트, A5",12000
```

이걸 아까처럼 쉼표로 자르면 가격이 들어가야 할 자리에 `A5"`가 들어간다. 정작 가격인 `12000`은 네 번째로 밀렸다.

{% include tech-diagram.html diagram=page.diagram %}

CSV에서 큰따옴표로 감싼 상품명 안에 있는 쉼표는 상품명의 일부다. 파이썬에서는 아래와 같이 `csv` 모듈을 사용하면 된다.

```python
import csv

line = 'NOTE-BLUE-01,"파란 줄노트, A5",12000'

print(line.split(","))
sku, name, price = next(csv.reader([line]))
print(name)
print(price)
```

상품명은 `파란 줄노트, A5`, 가격은 `12000`이 나온다. 참고로 상품명 자체에 큰따옴표가 들어가면 CSV에서는 보통 큰따옴표를 두 번 연달아 적는다. 때문에 원본에 있는 큰따옴표를 일괄적으로 지우면 상품명까지 바뀔 수 있다.

## TSV, XML, JSON

TSV는 각 항목을 탭으로 구분한다. 아래에서 옵션 코드하고 상품명 사이, 상품명하고 가격 사이에 탭이 하나씩 들어가 있다.

```text
sku	name	price
NOTE-BLUE-01	파란 줄노트, A5	12000
```

파일을 메모장으로 열어 보면 띄어쓰기를 여러 번 한 것처럼 보일 수 있다. 이 경우 스페이스로 잘라 버리면 파란 줄노트에서 ‘파란’하고 ‘줄노트’도 따로 떨어진다.

같은 상품을 XML로 만들면 아래와 같이 태그로 구분할 수 있다.

```xml
<item>
  <sku>NOTE-BLUE-01</sku>
  <name>파란 줄노트, A5</name>
  <price>12000</price>
</item>
```

광고주 쪽에서 상품을 API로 제공해 주는 경우엔 아래와 같이 JSON으로 받아서 가공할 수도 있다.

```json
{
  "sku": "NOTE-BLUE-01",
  "name": "파란 줄노트, A5",
  "price": 12000
}
```

## 매체에는 어떤 파일을 전달하나

위에 적은 `sku`, `name`, `price`는 예시로 정한 필드명이다. 광고주한테 JSON으로 받았더라도 매체에서 탭으로 구분된 파일을 요청하면 필드명을 해당 매체 양식에 맞추고 탭으로 구분해서 파일을 새로 만들어 주면 된다.

## 참고 문서

[Python에서 CSV 파일 읽고 쓰기](https://docs.python.org/ko/3/library/csv.html)

[RFC 4180의 CSV 파일 형식과 큰따옴표 처리](https://datatracker.ietf.org/doc/html/rfc4180#section-2)
