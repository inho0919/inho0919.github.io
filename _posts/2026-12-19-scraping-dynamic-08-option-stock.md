---
title: "상품 옵션별 품절 여부 수집하기"
description: "줄노트를 파란색으로 선택하면 8권 남았다고 나온다. 검은색으로 바꿨는데 아까하고 똑같이 8권이라고 나온다."
date: "2026-12-19 01:08:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 8
diagram:
  src: /assets/images/scraping/scraping-dynamic-08-option-stock.svg
  alt: "검은색을 누른 직후에는 파란색의 재고가 남아 있다. 재고 영역에 표시된 옵션 코드가 바뀐 뒤 품절을 확인한다."
  notes:
    - label: "선택 직후"
      text: "검은색을 눌러도 재고 쪽에는 잠깐 파란색 상품번호가 남아 있다."
    - label: "조회 완료"
      text: "재고에 적힌 상품번호가 선택한 옵션과 같아지면 그때 수량을 읽는다."
---

피드 만들 때 파란 줄노트는 8권, 검은 줄노트는 7권이 남아 있었다. 그다음 날 검은 줄노트만 7권이 다 팔렸다고 하자. 이번 실습 페이지인 `options.html`은 이 상태로 만들어 놨다.

## 상품 상세 페이지는 하나다

마케터한테 품절 여부를 확인해 달라고 상품 상세 페이지 주소를 하나 받았다고 하자. 해당 주소로 들어가 보니 상품명은 줄노트고 밑에 색상을 선택하는 부분이 있다.

파란색을 선택하니 구매가 가능하다. 그럼 마케터한테 해당 상품은 품절이 아니라고 얘기해도 될까? 만일 검은 줄노트로 광고를 진행하고 있다면 정작 확인해 줘야 할 건 검은색이다.

그래서 이번에는 페이지 주소가 한 개더라도 결과는 색상별로 한 줄씩 나오게끔 작업해 보려고 한다.

## 검은색을 선택했는데 왜 8권이 나오나

일단 브라우저에서 직접 파란색을 선택해 보고 검은색으로 바꿔 본다. 자세히 보면 색상은 바로 바뀌는데 그 밑에 있는 8권이라는 문구는 잠깐 그대로 있다가 품절로 바뀐다.

| 확인한 시점 | 선택한 색상 | 재고가 표시된 옵션 코드 | 표시 문구 |
| --- | --- | --- | --- |
| 파란색 조회 완료 | 파란색 | NOTE-BLUE-01 | 8권 |
| 검은색 선택 직후 | 검은색 | NOTE-BLUE-01 | 8권 |
| 검은색 조회 완료 | 검은색 | NOTE-BLACK-01 | 품절 |

{% include tech-diagram.html diagram=page.diagram %}

Selenium으로 색상을 바꾸자마자 재고가 적힌 부분을 가져오면 두 번째 줄에 있는 8권을 가져갈 수 있다. 재고 정보가 있는 태그가 나올 때까지 기다리게 해 놔도 마찬가지다. 파란색 선택했을 때부터 이미 해당 태그가 있었기 때문이다.

## 선택한 색상하고 재고가 맞는지 확인하기

실습 페이지에서 색상을 바꾸면 재고 문구하고 같이 `#stock`의 `data-id` 값도 바뀐다. 검은색을 선택했으면 여기에 검은 줄노트 코드가 들어왔는지 확인하고 나서 문구를 가져온다.

```python
from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select, WebDriverWait

def readStock(driver, sku):
    selector = f'#stock[data-id="{sku}"]'
    return driver.find_element(By.CSS_SELECTOR, selector).text.strip()

options = [("blue", "NOTE-BLUE-01"), ("black", "NOTE-BLACK-01")]

with webdriver.Chrome() as driver:
    driver.get("http://127.0.0.1:8000/options.html")
    for color, sku in options:
        Select(driver.find_element(By.ID, "color")).select_by_value(color)
        try:
            stock = WebDriverWait(driver, 10).until(
                lambda d: readStock(d, sku)
            )
        except TimeoutException:
            stock = "확인 불가"
        print(sku, stock)
```

실행 결과는 `NOTE-BLUE-01 8권`, `NOTE-BLACK-01 품절`이다. 위 소스는 색상 선택 부분을 HTML의 `select` 태그로 만들어 놔서 `Select`를 사용했다. 색상별로 동그란 버튼이 따로 있으면 해당 버튼을 클릭하는 식으로 바꿔야 한다.

참고로 검은색으로 바꿔도 계속 파란색 재고만 나올 경우에는 위 소스에서 확인 불가로 출력된다. 이걸 품절로 적어 버리면 내가 재고를 조회하지 못한 상품하고 실제로 다 팔린 상품이 엑셀에서 똑같이 보인다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Selenium에서 선택 목록 다루기](https://www.selenium.dev/documentation/webdriver/support_features/select_lists/)

[HTML select 태그와 option의 값](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/select)
