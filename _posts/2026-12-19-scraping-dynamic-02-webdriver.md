---
title: "Selenium과 WebDriver의 동작 원리"
description: "마케터한테 받은 건 상품 목록 주소 하나인데 Selenium 소스를 보면 쇼핑몰 주소 외에 주소가 하나 더 적혀 있는 경우가 있다."
date: "2026-12-19 01:14:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 2
diagram:
  src: /assets/images/scraping/scraping-dynamic-02-webdriver.svg
  alt: "파이썬이 ChromeDriver를 통해 브라우저에 제목을 요청한다. 파이썬에서 받은 제목은 Kapship 문구점이다."
  notes:
    - label: "명령"
      text: "파이썬에서 ChromeDriver를 거쳐 브라우저에 명령을 보낸다."
    - label: "결과"
      text: "파이썬으로 돌아온 제목은 크롬에서 현재 열어 놓은 페이지의 제목이다."
---

예를 들어 파란 줄노트가 있는지 확인하려면 일단 크롬을 켜고 문구점에 접속해서 상품명을 보면 된다. 내가 직접 조회할 때 주소창에 입력하는 건 하나밖에 없는데 나머지 주소 하나는 어디에 사용하나?

## 크롬을 누가 실행하나

일단 파이썬에서 크롬을 실행하고 접속하는 부분만 떼어 내면 아래와 같다. 직접 돌려 보려면 크롬이 설치된 PC에서 `python -m pip install selenium`으로 Selenium을 설치해 주면 된다.

```python
from selenium import webdriver

driver = webdriver.Chrome()
try:
    driver.get("http://127.0.0.1:8000/dynamic.html")
    print(driver.title)
finally:
    driver.quit()
```

여기서 `webdriver.Chrome()`까지만 실행해도 크롬이 뜬다. 아직 문구점 주소는 알려 주지도 않았다.

파이썬에서 Selenium 라이브러리를 사용해 크롬을 제어하는 경우 중간에 ChromeDriver라는 프로그램이 하나 들어간다. 크롬을 띄우고 주소로 이동하고 현재 페이지 제목을 가져오는 식으로 브라우저에 명령을 전달하고 결과를 받는 데 사용하는 규약이 WebDriver다.

위에서 `driver`라고 변수명을 적어 놨는데 이 변수에 크롬 실행 파일이 들어 있는 건 아니다. 파이썬에서 `driver.title`이라고 하면 지금 제어하고 있는 브라우저에 페이지 제목을 물어보고 그 값을 받아 온다. 실습 페이지의 경우 `Kapship 문구점`이 나온다.

{% include tech-diagram.html diagram=page.diagram %}

## Selenium 서버는 왜 따로 띄우나

PHP로 작업할 때는 Selenium 서버를 별도로 띄워 놓고 사용한 경우가 있었다. 예를 들어 아래와 같이 같은 PC에서 둘 다 실행했다고 하자. 주소하고 포트는 실습용으로 정했다.

| 주소 | 용도 |
| --- | --- |
| `http://127.0.0.1:4444` | Selenium 서버에 크롬 실행을 요청한다 |
| `http://127.0.0.1:8000/dynamic.html` | 실행된 크롬에서 문구점 상품 목록으로 이동한다 |

맨 위의 파이썬 소스에서는 ChromeDriver를 직접 사용하는 관계로 첫 번째 주소를 따로 적어 줄 일이 없었다. Selenium 서버를 거쳐서 작업할 경우에는 소스에서 첫 번째 주소로 브라우저를 하나 요청하고, 할당받은 브라우저로 두 번째 주소를 열게 된다. PHP라서 주소가 두 개 필요한 건 아니다.

이게 별거 아닌 거 같은데 막상 안 될 때 보면 얘기가 달라진다. 예를 들어 크롬에서 문구점에 접속이 잘된다고 해서 Selenium 서버까지 정상적으로 떠 있다는 얘기는 아니다. 반대로 크롬을 잘 띄워 놓고 문구점 주소를 잘못 전달했으면 크롬에는 엉뚱한 화면이 나온다.

## 그럼 크롬을 두 개 띄워 놓으면?

한쪽에서는 기획전 상품을 조회하고 다른 쪽에서는 인기 상품을 조회한다고 하자. 매번 크롬을 새로 실행하게 되면 어느 쪽에 상품명을 달라고 해야 하는지 구분이 돼야 한다.

브라우저 제어를 요청해서 새 세션이 만들어지면 해당 세션에 ID가 발급된다. 이후 페이지에 접속하거나 상품을 찾을 때 이 ID를 가지고 어느 세션에서 작업할지 구분한다. 크롬 안에서 새 탭을 하나 여는 경우에는 같은 세션에서 탭을 바꿔 가면서 작업할 수 있다.

위 소스 마지막에 있는 `quit()`은 해당 세션을 종료한다. 상품명을 조회하다가 중간에 에러가 나면 그 밑에 적어 놓은 소스는 실행이 안 될 수 있어서 종료하는 부분은 `finally`에 넣어 뒀다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Selenium에서 드라이버와 브라우저가 연결되는 방식](https://www.selenium.dev/documentation/overview/components/)

[WebDriver 세션과 브라우저 제어 명령](https://www.w3.org/TR/webdriver2/)
