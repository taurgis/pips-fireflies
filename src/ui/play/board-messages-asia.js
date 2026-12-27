/** Hindi, Chinese (simplified), Japanese and Korean for `board-messages.js`, as `messages-asia.js`. */
export default {
  hi: {
    board: 'खेल का मैदान', stop: '{where}: {what}', list: ', ',
    where: {
      topLeft: 'ऊपर बाएँ', top: 'ऊपर', topRight: 'ऊपर दाएँ', left: 'बाएँ', middle: 'बीच में',
      right: 'दाएँ', bottomLeft: 'नीचे बाएँ', bottom: 'नीचे', bottomRight: 'नीचे दाएँ',
    },
    light: { yellow: 'पीली रोशनी', blue: 'नीली रोशनी', red: 'लाल रोशनी', green: 'हरी रोशनी' },
    noLine: 'अभी कोई लकीर नहीं', line: 'लकीर बनी है', given: 'लकीर पहले से है', asleep: 'सोई है',
    mirrors: 'दर्पण: {light}', round: 'हमेशा वही चक्कर लगाती है', lamp: 'लालटेन: {lights}',
    turn: 'नंबर {n}', flower: 'फूल, देता है: {light}', nest: 'सोता हुआ काँटेदार चूहा',
    started: 'लकीर शुरू हुई: {light}। एक लालटेन चुनो।', drawn: 'लकीर बन गई: {light}।',
    short: 'लकीर लालटेन तक नहीं पहुँचती: {light}।', via: 'लकीर यहाँ तक है: {light}।',
    first: 'पहले एक रोशनी चुनो।', own: 'इसे तुम नहीं बनाते: {light}।',
  },
  'zh-Hans': {
    board: '游戏场地', stop: '{where}：{what}', list: '，',
    where: {
      topLeft: '左上', top: '上方', topRight: '右上', left: '左边', middle: '中间',
      right: '右边', bottomLeft: '左下', bottom: '下方', bottomRight: '右下',
    },
    light: { yellow: '黄色小灯', blue: '蓝色小灯', red: '红色小灯', green: '绿色小灯' },
    noLine: '还没有线', line: '已画线', given: '线已经画好', asleep: '在睡觉',
    mirrors: '镜像：{light}', round: '总是飞同一圈', lamp: '灯笼：{lights}',
    turn: '第{n}个', flower: '花，变成：{light}', nest: '睡着的刺猬',
    started: '开始画线：{light}。请选一个灯笼。', drawn: '线画好了：{light}。',
    short: '线到不了灯笼：{light}。', via: '线画到这里：{light}。',
    first: '请先选一盏小灯。', own: '这条不用你画：{light}。',
  },
  ja: {
    board: 'あそびば', stop: '{where}：{what}', list: '、',
    where: {
      topLeft: '左上', top: '上', topRight: '右上', left: '左', middle: 'まんなか',
      right: '右', bottomLeft: '左下', bottom: '下', bottomRight: '右下',
    },
    light: { yellow: 'きいろの光', blue: 'あおの光', red: 'あかの光', green: 'みどりの光' },
    noLine: 'まだ線がない', line: '線をかいた', given: '線はもうある', asleep: 'ねている',
    mirrors: 'かがみ：{light}', round: 'いつも同じ道をとぶ', lamp: 'ちょうちん：{lights}',
    turn: '{n}ばん', flower: '花、かわる色：{light}', nest: 'ねているハリネズミ',
    started: '線をはじめた：{light}。ちょうちんをえらんでね。', drawn: '線をかいた：{light}。',
    short: '線がちょうちんにとどかない：{light}。', via: '線はここまで：{light}。',
    first: 'さきに光をえらんでね。', own: 'これはかかなくていいよ：{light}。',
  },
  ko: {
    board: '놀이판', stop: '{where}: {what}', list: ', ',
    where: {
      topLeft: '왼쪽 위', top: '위', topRight: '오른쪽 위', left: '왼쪽', middle: '가운데',
      right: '오른쪽', bottomLeft: '왼쪽 아래', bottom: '아래', bottomRight: '오른쪽 아래',
    },
    light: { yellow: '노란 불빛', blue: '파란 불빛', red: '빨간 불빛', green: '초록 불빛' },
    noLine: '아직 선 없음', line: '선 그림', given: '선이 이미 있음', asleep: '자는 중',
    mirrors: '거울: {light}', round: '늘 같은 길로 날아요', lamp: '등불: {lights}',
    turn: '{n}번', flower: '꽃, 바뀌는 색: {light}', nest: '자는 고슴도치',
    started: '선 시작: {light}. 등불을 골라요.', drawn: '선을 그렸어요: {light}.',
    short: '선이 등불에 닿지 않아요: {light}.', via: '선이 여기까지 가요: {light}.',
    first: '먼저 불빛을 골라요.', own: '이건 그리지 않아요: {light}.',
  },
};
