---
title: "더보기 버튼과 무한 스크롤 처리하기"
description: "기획전 페이지에 있는 상품을 전부 뽑아 달라고 해서 봤더니 상품이 두 개다. 스크롤을 좀 내리니까 밑에 두 개가 더 생겼다."
date: "2026-12-19 01:09:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 7
diagram:
  src: /assets/images/scraping/scraping-dynamic-07-load-more.svg
  alt: "처음에 읽은 줄노트 두 개가 더보기 후에도 남아 있다. 두 번에 걸쳐 전부 더하면 중복 두 건이 생긴다."
  notes:
    - label: "추가된 상품"
      text: "더보기를 누르고 나서 새로 나온 건 볼펜 두 개다."
    - label: "전체 상품"
      text: "줄노트 두 개에 볼펜 두 개까지 해서 중복을 빼면 총 네 건이다."
---

페이지 번호가 있으면 1페이지부터 마지막 페이지까지 주소를 바꿔 가면서 요청할 수 있는 경우가 있다. 근데 Kapship 문구점의 이번 기획전은 처음부터 끝까지 주소가 똑같다.

실습용으로 페이지를 두 개 만들어 놨다. `more.html`은 더보기 버튼을 눌러야 하고 `scroll.html`은 맨 밑으로 스크롤을 내려야 한다. 둘 다 처음엔 파란 줄노트하고 검은 줄노트만 나온다.

## 줄노트가 네 개가 됐다

일단 처음에 보이는 상품 두 개를 리스트에 담아 놨다. 더보기 버튼을 눌렀더니 빨간 볼펜하고 파란 볼펜이 추가됐다. 그래서 아까처럼 상품 목록을 쭉 읽어다가 같은 리스트에 넣었다.

| 구분 | 수집한 상품 | 누적 건수 |
| --- | --- | ---: |
| 최초 조회 | 파란 줄노트, 검은 줄노트 | 2 |
| 더보기 클릭 후 | 파란 줄노트, 검은 줄노트, 빨간 볼펜, 파란 볼펜 | 6 |

상품은 네 개인데 여섯 건이 들어갔다. 줄노트 두 개를 한 번씩 더 넣은 거다. 페이지에 있는 상품들을 지우고 그 자리에 볼펜 두 개를 넣어 주는 게 아니고 기존 상품 밑에 이어서 붙여 주기 때문이다.

{% include tech-diagram.html diagram=page.diagram %}

## 더보기 버튼을 누르고 나서

이번에는 상품을 다 띄운 다음에 한 번만 가져와 보자. 두 페이지 다 상품이 추가되면 `#products`의 `data-state` 값이 `ready`에서 `done`으로 바뀐다. 더보기 버튼도 이때 없어진다.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

def readProducts(driver, page):
    driver.get("http://127.0.0.1:8000/" + page)

    if page == "more.html":
        driver.find_element(By.ID, "more").click()
    else:
        driver.execute_script(
            "window.scrollTo(0, document.documentElement.scrollHeight)"
        )

    products = WebDriverWait(driver, 10).until(
        lambda d: d.find_element(By.CSS_SELECTOR, '#products[data-state="done"]')
    )
    return [item.text for item in products.find_elements(By.CSS_SELECTOR, ".name")]

with webdriver.Chrome() as driver:
    for page in ("more.html", "scroll.html"):
        print(page, readProducts(driver, page))
```

위 소스를 실행해 보면 페이지별로 줄노트 두 개, 볼펜 두 개가 순서대로 나온다. 스크롤 쪽에 들어간 자바스크립트는 문서 높이만큼 아래로 내려가라는 얘기다. 만일 브라우저 안에 별도로 스크롤을 내리는 상품 목록이 있다면 문서 맨 밑까지 내려 봐야 해당 목록은 그대로일 수도 있다.

## 더보기를 몇 번 눌러야 하나

여기서는 한 번만 누르면 끝나게끔 해 놨다. 실제로는 더보기를 눌러서 상품이 추가된 다음에 또 더보기가 나올 수 있다. 이 경우에는 클릭하기 전에 마지막 상품의 ID와 현재 개수를 확인해 둔다. 클릭 후에 개수가 늘었는지 보고 다음 더보기 버튼을 다시 찾으면 된다.

근데 스크롤을 내렸다가 올려 보니 맨 위에 있던 줄노트가 태그 자체에서 사라지는 경우는 어떨까? 화면에 보이는 부분만 그때그때 갈아 끼우는 식이면 끝까지 내려가서 한 번에 가져올 수가 없다. 이때는 중간중간 상품을 받아 두고 이미 담은 상품 ID인지 확인해서 넣어 준다.

같은 상품들만 계속 나온다면 일단 수집을 중지하고 어디까지 가져왔는지 확인한다. 마지막까지 다 가져온 건지는 이걸로 알 수가 없다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Selenium으로 요소 클릭하기](https://www.selenium.dev/documentation/webdriver/elements/interactions/)

[자바스크립트에서 페이지 스크롤하기](https://developer.mozilla.org/ko/docs/Web/API/Window/scrollTo)
