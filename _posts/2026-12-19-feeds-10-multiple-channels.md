---
title: "하나의 원본으로 여러 매체의 피드 만들기"
description: "구글에 전달하는 파일하고 메타에 전달하는 파일이 있는데, 노트 분류를 변경해 달라는 요청이 들어오면 소스를 몇 군데 수정해야 할까?"
date: "2026-12-19 00:06:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Feeds
series_order: 10
diagram:
  src: /assets/images/feeds/feeds-10-multiple-channels.svg
  alt: "상품 두 건을 가공하면 구글 기본 파일 두 건, 보조 파일 한 건, 메타 파일 두 건이 나온다."
  notes:
    - label: "구글"
      text: "기본 파일에는 두 건을 다 넣고 행사 구분은 별도 파일로 만들었다."
    - label: "메타"
      text: "상품 두 건에 행사 구분을 붙여서 파일 하나로 전달했다."
---

만일 구글 피드 만드는 소스에 노트 분류하는 부분이 있고 메타 피드 쪽에도 똑같이 들어가 있으면 두 군데 다 수정해야 한다. 하나만 수정하면 같은 광고주 상품인데도 구글하고 메타에서 잡히는 노트 개수가 달라질 수 있다.

실제로 여러 매체에 피드를 공급할 때는 상품 분류하고 할인율 계산하는 부분을 같이 쓰고, 최종 파일을 만드는 부분에서 매체별로 필요한 내용을 따로 처리했다.

## 어디까지 같이 쓸 수 있을까?

Kapship에서 진행하는 개학 행사에 파란 줄노트만 들어간다. 마케터한테 받은 행사 상품 목록하고 대조하는 작업은 한 번만 해도 된다.

근데 구글은 앞에서 보조 피드를 따로 만들어 줬고, 메타는 일반 상품 피드에 행사 구분을 넣어 주기로 했다. 상품은 똑같은데 값을 써 줄 위치가 다르다.

{% include tech-diagram.html diagram=page.diagram %}

| 상품 | 구글 기본 피드 | 구글 보조 피드 | 메타 피드 |
| --- | --- | --- | --- |
| 파란 줄노트 | 12000 KRW | 개학행사 | 12000 KRW, 개학행사 |
| 검은 줄노트 | 12000 KRW | 해당 행 없음 | 12000 KRW, 일반 |

위 표는 금액하고 행사 구분만 표시했다. 구글 기본 피드하고 메타 피드에 상품 두 건씩, 구글 보조 피드는 한 건이 나와야 한다.

## 파일을 따로 만들어 주는 부분

아래는 공통으로 쓰는 컬럼 세 개하고 행사 구분만 가지고 만든 파이썬 예제다. 실제로 등록하려면 이미지 주소, 상품 설명 등 매체에서 요구하는 나머지 값도 넣어 줘야 한다.

```python
import csv
from pathlib import Path

products = [
    ("NOTE-BLUE-01", "파란 줄노트", 12000),
    ("NOTE-BLACK-01", "검은 줄노트", 12000),
]
event_ids = {"NOTE-BLUE-01"}

google, labels, meta = [], [], []
for sku, name, price in products:
    common = [sku, name, f"{price} KRW"]
    in_event = sku in event_ids
    google.append(common)
    if in_event:
        labels.append([sku, "개학행사"])
    meta.append(common + ["개학행사" if in_event else "일반"])

def export(path, header, rows, sep):
    with Path(path).open("x", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, delimiter=sep)
        writer.writerow(header)
        writer.writerows(rows)

fields = ["id", "title", "price"]
export("google.tsv", fields, google, "\t")
export("labels.tsv", ["id", "custom_label_0"], labels, "\t")
export("meta.csv", fields + ["custom_label_0"], meta, ",")
```

빈 폴더에서 실행하면 파일 세 개가 생긴다. 예제에서는 같은 이름의 파일이 있으면 덮어쓰지 않게 `"x"`로 열었다. 구글 쪽은 탭으로 구분했고 메타 쪽은 쉼표로 구분했다. 앞 파일을 쓰고 뒤에서 에러가 날 수 있으니 실제 공급할 때는 별도 폴더에 전부 만들어 놓고 확인한 다음에 올리는 게 좋다.

## 행사 상품이 하나 더 추가되면

`event_ids`에 `"NOTE-BLACK-01"`을 추가해서 다른 빈 폴더에서 다시 실행해 보면 된다.

구글 보조 피드는 한 줄이 추가된다. 메타는 기존에 있던 검은 줄노트의 `일반`이 `개학행사`로 변경된다. 구글 기본 피드는 두 파일을 비교해 봐도 달라진 게 없어야 한다.

매체가 여러 개 붙어 있는 경우에 이걸 확인해 두는 게 좋다. 행사 구분 하나 추가해 줬을 뿐인데 멀쩡하게 잘 나가던 다른 매체 피드에 컬럼이 하나 더 생길 수도 있다.

## 참고 문서

[Python csv 모듈의 구분자 설정과 파일 쓰기](https://docs.python.org/ko/3/library/csv.html)

[구글 기본 데이터 소스와 보조 데이터 소스의 차이](https://support.google.com/merchants/answer/14990942?hl=ko)
