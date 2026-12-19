---
title: "PHP cURL로 상품 정보 수집하기"
description: "PHP에서 분명히 상품 목록이 쭉 출력되는 것까지 확인했는데 정작 해당 내용을 담아 놓은 변수를 출력해 보니 1이 나온다."
date: "2026-12-19 01:20:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 6
diagram:
  src: /assets/images/scraping/scraping-static-06-php-curl.svg
  alt: "전송 자체가 실패한 경우와, 전송은 끝났지만 서버가 404를 응답한 경우를 구분한다."
  notes:
    - label: "전송 실패"
      text: "반환값이 false인지 확인하고 cURL에서 넘긴 오류를 읽는다."
    - label: "본문 수신"
      text: "404 안내문도 문자열로 받을 수 있어서 응답 코드까지 확인한다."
---

자사몰 상품 정보를 수집할 때 파이썬으로 작업한 것도 있고 PHP로 작업한 것도 있다. PHP에서 목록 페이지를 요청할 때는 cURL을 사용했다. 이번에는 앞에서 파이썬으로 호출했던 문구점 주소를 그대로 사용해 보자.

## 화면에 출력은 됐는데 변수에는 뭐가 들어 있나

PHP에서 cURL 확장 모듈이 활성화되어 있어야 한다. 터미널에서 `php -m`을 입력해 보면 현재 사용 중인 PHP에 어떤 모듈이 올라와 있는지 확인할 수 있다. 이 중에 `curl`이 있으면 된다.

아래 내용을 `list.php`로 저장해 놓고 예제 문구점이 실행 중인 상태에서 `php list.php`로 실행해 보면 된다.

```php
<?php
$url = 'http://127.0.0.1:8000/list.html';
$ch = curl_init($url);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);
$html = curl_exec($ch);

echo PHP_EOL;
var_dump($html);
```

아까 파이썬 소스에서는 `print(html)`을 해 줬는데 위에는 HTML을 출력하라고 적어 놓은 데가 없다. 근데 실행해 보면 HTML이 다 나오고 맨 밑에 `bool(true)`가 나온다.

`curl_exec`은 기본적으로 받아온 내용을 바로 출력한다. 위의 경우 실행에 성공해서 `$html`에 들어간 값은 `true`다. 이걸 `var_dump` 대신 `echo $html;`로 찍으면 1이 나온다.

{% include tech-diagram.html diagram=page.diagram %}

## 받아온 내용을 가지고 작업하려면

쇼핑몰에서 받은 HTML 중에 상품 정보만 따로 뽑아서 엑셀로 내려받게 해 달라고 하자. 그러면 HTML을 바로 출력해 버리면 곤란하다. 엑셀에 넣을 상품명 하나도 아직 못 가져왔는데 쇼핑몰 소스가 먼저 쭉 나가 버리는 셈이다.

이럴 때 사용하는 옵션이 `CURLOPT_RETURNTRANSFER`다. 아까 소스를 아래와 같이 변경했다.

```php
<?php
$url = 'http://127.0.0.1:8000/list.html';
$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 3,
    CURLOPT_TIMEOUT => 10,
]);

$html = curl_exec($ch);
if ($html === false)
{
    throw new RuntimeException(curl_error($ch));
}

$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
if ($status !== 200)
{
    throw new RuntimeException("HTTP $status");
}

echo gettype($html), PHP_EOL;
var_dump(strpos($html, 'NOTE-BLUE-01') !== false);
```

이번엔 `string`하고 `bool(true)` 딱 두 줄만 나온다. 맨 밑에 있는 `true`는 파란 줄노트 상품번호가 `$html` 안에 있다는 얘기다. 첫 번째 소스에서 출력했던 `true`하고 의미가 다르다.

## 에러 체크를 왜 두 번 하나

예제 문구점을 종료하고 두 번째 소스를 실행하면 아예 연결이 안 되기 때문에 `curl_exec`에서 `false`를 반환한다. 이때는 `curl_error`로 내용을 확인하면 된다.

다시 문구점을 실행하고 이번에는 파일명을 `listt.html`로 잘못 적었다고 하자. 해당 파일이 없다는 안내 페이지는 받아 왔으니 위에 있는 첫 번째 조건문은 그냥 넘어간다. 그 밑에서 상태 코드를 체크할 때 404가 걸린다.

둘 다 파란 줄노트는 못 가져왔는데 하나는 문구점을 다시 실행해 줘야 되고 다른 하나는 주소에서 t 하나만 지워 주면 된다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[PHP curl_exec의 실행 결과와 반환값](https://www.php.net/manual/en/function.curl-exec.php)

[PHP curl_getinfo로 요청 결과 확인하기](https://www.php.net/manual/en/function.curl-getinfo.php)
