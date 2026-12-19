---
title: "PHP에서도 Selenium을 사용할 수 있을까?"
description: "기존에 PHP로 만들어 놓은 페이지에 상품 조회 버튼 하나 추가하려고 하는데 상품을 가져오는 부분만 파이썬으로 만들어야 할까?"
date: "2026-12-19 01:12:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 4
diagram:
  src: /assets/images/scraping/scraping-dynamic-04-php-webdriver.svg
  alt: "실습용 PC에서 Selenium 서버는 크롬을 실행하고 문구점 서버는 크롬에 상품 목록을 보내 준다."
  notes:
    - label: "PHP"
      text: "실습 예제에서는 PHP가 Selenium 서버에 브라우저를 요청한다."
    - label: "크롬"
      text: "크롬에서 문구점 주소로 접속하고 나면 PHP 쪽에서 상품 목록을 읽는다."
---

내가 작업할 때는 PHP에서도 Selenium을 사용했다. PHP 쪽에서는 `php-webdriver`를 설치해서 사용했고 Selenium 서버는 별도로 실행해 놓고 호출하는 방식이었다.

이번에는 앞에서 파이썬으로 가져온 줄노트 두 개의 재고를 PHP로 똑같이 가져와 보려고 한다. 일단 터미널에서 상품 두 개가 조회되는지부터 확인해 보자.

## PHP에서 사용할 라이브러리 설치하기

실습할 PC에 크롬, PHP 8, Composer, 자바가 설치돼 있다고 가정한다. PHP에서는 cURL하고 zip 확장 기능도 사용한다. 빈 폴더를 하나 만들고 해당 폴더에서 아래와 같이 실행한다.

```bash
composer require php-webdriver/webdriver
```

실행하고 나면 `vendor` 폴더가 생성된다. 그 안에 있는 `autoload.php`를 밑에 PHP 소스에서 불러다 쓸 거다.

여기까지만 하고 실행하면 문구점에 접속하기도 전에 연결이 안 된다고 할 수 있다. 지금 설치한 건 PHP에서 명령을 전달할 때 사용하는 라이브러리다. 그럼 해당 명령은 어디서 받나?

{% include tech-diagram.html diagram=page.diagram %}

## Selenium 서버 실행하기

[Selenium 다운로드 페이지](https://www.selenium.dev/downloads/)에서 Selenium Server 4의 최신 jar 파일을 받아 위 폴더에 넣는다. 자바는 해당 버전에서 요구하는 사양에 맞춰 준다. 아래 명령어에서 파일명은 편의상 `selenium-server.jar`로 변경했다.

```bash
java -jar selenium-server.jar standalone --host 127.0.0.1 --bind-host true --port 4444 --selenium-manager true
```

여기서는 내 PC에서만 접속할 수 있게 해 놨다. 실행 후에 창을 닫아 버리면 서버도 종료되니까 그대로 두고 터미널을 하나 더 열어 준다.

## PHP에서 크롬 호출하기

`vendor` 폴더하고 같은 위치에 `stock.php` 파일을 하나 만든다. 실습용 문구점도 별도로 실행이 돼 있어야 한다.

```php
<?php
use Facebook\WebDriver\Remote\DesiredCapabilities;
use Facebook\WebDriver\Remote\RemoteWebDriver;
use Facebook\WebDriver\WebDriverBy;

require __DIR__ . '/vendor/autoload.php';

$driver = RemoteWebDriver::create(
    'http://127.0.0.1:4444',
    DesiredCapabilities::chrome()
);
try
{
    $driver->get('http://127.0.0.1:8000/dynamic.html');
    $items = $driver->wait(10, 200)->until(function ($browser)
    {
        $rows = $browser->findElements(
            WebDriverBy::cssSelector('#products li.product')
        );
        return $rows ?: false;
    });
    foreach ($items as $item)
    {
        $name = $item->findElement(WebDriverBy::cssSelector('.name'));
        $stock = $item->findElement(WebDriverBy::cssSelector('.stock'));
        echo $name->getText(), ' ', $stock->getText(), PHP_EOL;
    }
}
finally
{
    $driver->quit();
}
```

`php stock.php`로 실행하면 파란 줄노트 8권, 검은 줄노트 7권이 나온다. 서버를 띄워 놓은 창에 로그가 계속 올라갈 텐데 상품명하고 재고는 PHP를 실행한 창에 출력된다.

`wait(10, 200)`에서 앞에 있는 10은 초 단위고 뒤에 있는 200은 밀리초 단위다. 상품이 없으면 빈 배열이 나온다. 그때 `false`를 넘겨 주면 잠깐 있다가 다시 조회해 보는 식이다. 실습 페이지에서는 두 상품이 한 번에 나온다.

결과를 출력하고 `quit()`까지 실행했는데 아까 자바로 실행한 창을 보면 Selenium 서버가 계속 떠 있다. 그럼 다음에 상품 조회 요청이 들어오면 어떻게 하면 될까? 서버는 이미 떠 있으니 PHP만 다시 실행해 주면 된다. 실습이 끝났으면 서버를 실행한 창에서 Ctrl+C로 종료한다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[PHP WebDriver 설치와 브라우저 실행 방법](https://github.com/php-webdriver/php-webdriver)

[Selenium 서버 실행 옵션](https://www.selenium.dev/documentation/grid/configuration/cli_options/)
