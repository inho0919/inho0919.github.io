---
title: "잘 돌아가던 Selenium이 갑자기 동작하지 않는다면?"
description: "마케터한테 상품 조회가 안 된다고 연락이 왔다고 하자. 다른 기획전 주소를 넣고 돌려 봐도 똑같이 안 된다고 한다."
date: "2026-12-19 01:03:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 13
diagram:
  src: /assets/images/scraping/scraping-dynamic-13-troubleshooting.svg
  alt: "크롬을 띄우는 단계와 주소를 여는 단계, 상품을 찾는 단계에서 각각 확인할 항목을 나눴다."
  notes:
    - label: "브라우저 실행"
      text: "크롬이 뜨지 않았다면 아직 상품을 찾는 부분까지 가지 못했다."
    - label: "상품 조회"
      text: "목록이 떴다면 수집하려던 상품이 있는지, 기존 조건으로 찾을 수 있는지 본다."
---

이럴 때 일단 내 PC에서 브라우저를 하나 열고 해당 주소로 들어가 본다. 상품이 잘 나온다. 그럼 쇼핑몰 쪽에서 상품명 태그를 바꿨나 싶어서 보니 그것도 그대로다.

근데 소스를 돌려 보니 아예 크롬이 뜨질 않는다. 그러면 아까 상품명 태그를 한참 확인할 필요가 없었다.

## 어디까지 실행이 됐을까?

파이썬에서 크롬을 실행해서 줄노트 두 개 가져오는 소스에 몇 줄 추가해 보자. 이번엔 마지막에 실행한 순서대로 번호를 찍어서 어디까지 진행이 됐는지 볼 거다.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

print("1. 크롬 실행 요청")
with webdriver.Chrome() as driver:
    print("2. 크롬 실행 완료")
    driver.get("http://127.0.0.1:8000/dynamic.html")
    print("3. 페이지 이동 완료", driver.title)
    box = WebDriverWait(driver, 5).until(
        lambda d: d.find_element(By.CSS_SELECTOR, '#products[data-state="done"]')
    )
    print("4. 상품 목록 확인", len(box.find_elements(By.CSS_SELECTOR, "li.product")))
```

실습용 문구점을 실행해 놓고 그대로 돌리면 마지막에 2가 나온다. 이번엔 주소는 그대로 두고 `#products` 뒤에 s를 하나 더 붙여서 `#productss`로 변경해 보자. 3번까지는 나오고 4번이 나오기 전에 `TimeoutException`이 발생한다.

다시 선택자를 원래대로 돌려놓고 문구점 주소에 있는 `dynamic.html`만 `dynamicc.html`로 바꿔 보자. 이번에도 3번까지 나온다. 근데 옆에 찍힌 제목을 보면 문구점이 아니다. 파일이 없다는 안내 페이지를 열어 놓고 상품 목록이 나올 때까지 기다린 거다.

{% include tech-diagram.html diagram=page.diagram %}

## 처음부터 크롬이 안 떴으면?

1번만 나오고 2번이 안 나왔으면 일단 발생한 에러를 읽어 봐야 한다. 예를 들어 `SessionNotCreatedException`이 발생했을 때 에러 내용에 현재 크롬 버전하고 드라이버가 지원하는 버전이 다르다고 적혀 있으면 이쪽부터 확인하면 된다. 같은 예외라도 뒤에 나오는 설명은 다를 수 있다.

PHP로 작업할 때는 Selenium 쪽을 따로 띄워 놓고 호출해서 사용했었다. 이때는 문구점이 잘 열려도 PHP에서 해당 프로그램에 연결을 못 하면 상품을 조회할 수 없다. 4편에서 띄워 놨던 Selenium 서버를 종료하고 PHP 소스만 다시 실행해 보면 구분하기가 쉽다. 다시 테스트할 땐 서버부터 실행해 주면 된다.

## 작업은 끝났는데 크롬은 왜 계속 떠 있나

운영하다 보면 상품 조회는 끝난 지 한참 됐는데 브라우저가 정리되지 않고 남아 있는 경우도 있었다.

위에서 선택자를 일부러 틀리게 해 놨을 때 크롬이 어떻게 됐는지 한번 보자. 4번까지 못 갔는데도 창은 닫혔다. `with` 안에서 예외가 나더라도 해당 블록을 빠져나갈 때 드라이버를 종료하기 때문이다.

이걸 확인한다고 다른 사람이 쓰는 크롬까지 전부 종료해 버릴 수는 없다. 내가 실행한 작업에서 에러가 났을 때도 해당 세션을 정리하게끔 했는지부터 확인하는 게 좋다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Selenium에서 자주 발생하는 오류](https://www.selenium.dev/documentation/webdriver/troubleshooting/errors/)

[WebDriver 세션 종료하기](https://www.selenium.dev/documentation/webdriver/interactions/windows/#quitting-the-browser-at-the-end-of-a-session)
