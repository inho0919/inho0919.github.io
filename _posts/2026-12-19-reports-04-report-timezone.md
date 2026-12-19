---
title: "어제 광고비를 조회했는데 날짜가 다르다"
description: "한국에서 아침 8시에 출근해서 어제 광고비를 뽑아 달라고 하면 서버에서도 어제 날짜를 넣어 주면 될까?"
date: "2026-12-19 15:12:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 4
diagram:
  src: /assets/images/reports/reports-04-report-timezone.svg
  alt: "서울에서 12월 19일 0시 30분은 UTC로 12월 18일 15시 30분이다."
  notes:
    - label: "보고서 날짜"
      text: "광고 계정에서 하루를 나누는 시간대를 확인한다."
    - label: "실행 시각"
      text: "서버의 달력만 보고 조회 날짜를 정하면 하루가 어긋날 수 있다."
---

오늘이 12월 20일이라고 하자. 마케터가 얘기한 어제는 당연히 12월 19일이다. 근데 서버에서 오늘 날짜를 출력해 보니 아직 12월 19일이다. 여기서 하루를 빼면 18일자 데이터를 조회하게 된다.

## 서버 시간이 잘못된 건가

Kapship의 구글 광고 계정은 서울 시간으로 설정했고 수집 프로그램이 동작하는 서버는 UTC를 쓴다고 하자. UTC는 세계 협정시라고 하는데, 한국은 이 시간보다 9시간 빠르다.

| 구분 | 서울 | UTC |
| --- | --- | --- |
| 광고 클릭 | 12월 19일 00시 30분 | 12월 18일 15시 30분 |
| 보고서 조회 | 12월 20일 08시 | 12월 19일 23시 |

첫 번째 줄은 광고를 두 번 클릭했다는 얘기가 아니다. 똑같은 시점을 서로 다른 시간대로 적어 놓은 거다.

{% include tech-diagram.html diagram=page.diagram %}

## 어제 날짜를 언제 구할까

구글 광고에서 시간별로 나눠서 실적을 보면 계정에 설정해 놓은 시간대를 기준으로 나온다. 파이썬에서 수집할 날짜를 지정할 때도 이 계정 시간대로 바꾼 다음에 하루를 빼 보자.

```python
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

now = datetime(2026, 12, 19, 23, tzinfo=timezone.utc)
today = now.astimezone(ZoneInfo("Asia/Seoul")).date()
print(today - timedelta(days=1))
```

실행 시점에 따라 결과가 바뀌지 않게 위 표의 조회 시간을 직접 넣었다. 결과는 `2026-12-19`다.

## 이미 날짜별로 합산해서 받았다면

서울 시간으로 19일 하루를 보려면 UTC 기준으로 18일 15시부터 19일 15시 직전까지의 내역이 필요하다. UTC 기준 18일자 광고비가 1만 원이라고 하자. 이 중에 오후 3시 이후에 얼마를 썼는지는 합계만 보고 알 수가 없다.

그래서 일자별로 합산된 파일을 전달받았을 때는 파일명에 적힌 날짜가 어느 시간대 기준인지도 확인해 봐야 한다. 시간대가 다르면 원본에서 원하는 시간대로 다시 조회할 수 있는지, 아니면 시간별 내역을 받을 수 있는지 물어보는 게 좋다.

## 참고 문서

[Google Ads 계정의 시간대 설정과 보고서](https://support.google.com/google-ads/answer/9842104?hl=ko)

[파이썬에서 지역별 시간대 사용하기](https://docs.python.org/3/library/zoneinfo.html)
