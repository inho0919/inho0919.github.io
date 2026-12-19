---
title: "에러는 없는데 수집된 상품이 0건이다"
description: "아침에 수집이 잘 끝났다고 해서 엑셀 파일을 열어 봤는데 상품명, 판매가, 재고라고만 적혀 있다."
date: "2026-12-19 01:02:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 14
diagram:
  src: /assets/images/scraping/scraping-dynamic-14-empty-results.svg
  alt: "오류 없이 끝나도 목록이 0건일 수 있다. 상품 두 개를 가져왔어도 한 상품의 재고가 비었을 수 있다."
  notes:
    - label: "상품 건수"
      text: "조회가 끝났는데 0건이면 실제 목록도 비어 있는지 확인한다."
    - label: "수집 항목"
      text: "상품 두 개를 가져왔더라도 재고가 한쪽만 들어오면 수량을 다시 확인해야 한다."
---

첫 번째 줄에 컬럼명만 들어가 있고 그 밑으로 아무것도 없다. 그러면 엑셀 파일을 만드는 쪽부터 봐야 하나?

## 애초에 몇 건을 가지고 왔나

앞에서 Selenium으로 상품을 가져올 때 `find_elements`를 사용했다. 이때 해당되는 상품이 하나도 없으면 빈 리스트가 나온다. 그걸 가지고 `for`문을 돌리면 한 번도 안 돈다. 그 전에 엑셀에 컬럼명은 미리 적어 놨고 반복문 밑에 저장하는 부분이 있으면 위에서 얘기한 파일이 나온다.

판매 중인 상품이 한 개도 없어서 그럴 수도 있다. 기획전 종료일이 어제까지였으면 오늘 해당 주소에 들어가 봐야 상품이 안 나올 수 있다.

근데 문구점에 들어가 보니까 상품이 두 개 다 있다. 그러면 얘기가 좀 달라진다.

## 에러가 안 났는데 알림을 어떻게 받나

내가 수집기 운영할 때는 결과가 0건인 경우에도 알림을 받게끔 해 놨다. 알림이 오면 수집한 주소하고 조회 조건을 가지고 사이트에 들어가서 확인했다. 상품이 그대로 있으면 그다음엔 받아 온 내용이 이전하고 달라진 게 있는지 봤다.

예를 들어 개발자 도구에서 상품 한 개씩 감싸고 있던 `li` 태그가 `div`로 바뀌었다고 하자. 브라우저에서는 예전하고 별 차이가 없어 보이는데 `li.product`로 찾고 있던 소스에서는 전부 빠질 수 있다.

이런 경우에는 빈 파일을 일단 전달해 놓고 나중에 수정해서 또 보내는 게 좀 애매하다. 처음에 받은 파일을 기준으로 이미 작업을 해 버릴 수도 있다. 일부 상품만 수집된 게 확인된 경우에도 결과 전달을 보류하고 원인을 수정한 다음에 다시 수집했다.

{% include tech-diagram.html diagram=page.diagram %}

## 두 건 다 가져왔는데 재고가 한 건만 들어가 있다

사실 0건일 때만 알림을 받게 하면 아래와 같은 경우에는 알 수가 없다.

| 상품명 | 판매가 | 재고 |
| --- | ---: | ---: |
| 파란 줄노트 | 12,000원 | 8 |
| 검은 줄노트 | 12,000원 | |

오늘도 두 건이고 어제도 두 건이다. 근데 마케터가 확인하려고 했던 건 검은 줄노트가 품절됐는지 여부다. 이러면 두 건 다 가져왔다고 해 봐야 정작 필요한 답은 못 준다.

지금 다시 만든다고 하면 건수 확인하는 부분에 이런 식으로 체크를 하나 더 넣을 거 같다. 예제는 재고가 있으면 정수로 넣고 확인을 못 했으면 `None`으로 넣었다.

```python
def checkStock(rows):
    if not rows:
        return ["상품 0건 확인 필요"]

    issues = []
    for index, row in enumerate(rows, start=1):
        sku = row.get("id")
        if not sku:
            issues.append(f"{index}번째 상품번호 누락")
            continue
        stock = row.get("stock")
        if type(stock) is not int or stock < 0:
            issues.append(f"{sku} 재고 확인 필요")
    return issues

rows = [
    {"id": "NOTE-BLUE-01", "stock": 8},
    {"id": "NOTE-BLACK-01", "stock": None},
]
print(checkStock([]))
print(checkStock(rows))
rows[1]["stock"] = 0
print(checkStock(rows))
```

마지막에 검은 줄노트 재고를 0으로 변경하고 실행하면 빈 리스트가 나온다. 아까는 상품 목록이 비어 있는 거였고 여기서는 확인해 달라고 적어 놓은 내용이 하나도 없는 거다.

`if not stock`으로 체크했으면 재고가 0인 상품도 매번 걸린다. 품절 여부를 알아보려고 수집하는 건데 정작 품절 상품이 나올 때마다 나한테 확인해 달라고 알림이 오는 셈이다.

## 참고 문서

[Selenium으로 조건에 맞는 요소 여러 개 가져오기](https://www.selenium.dev/documentation/webdriver/elements/finders/)

[파이썬에서 0과 빈 값이 조건문에서 처리되는 방식](https://docs.python.org/ko/3/library/stdtypes.html#truth-value-testing)
