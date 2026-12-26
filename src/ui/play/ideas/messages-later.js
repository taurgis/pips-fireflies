/** What Pip says about the last two ideas, lines that may not cross and ticklish lights, in the other languages. */
const texts = (ask, win, fence, tickle, nobody, two, one, around) => ({
  apart: { ask, win, fence },
  ticklish: { ask: tickle, win: nobody, miss: { two, one }, around },
});

export default {
  de: texts(
    'Über einen Zaun geht es nicht. Flieg {redo} außen herum.', 'Schön außen herum geflogen!', 'Flieg um den Zaun von {other} herum.',
    'Sie kitzeln sich! Zeichne {redo} einen anderen Weg.', 'Niemand wurde gekitzelt. Toll!',
    'Hihi, das kitzelt! Zeichne {one} oder {two} neu.', 'Hihi, das kitzelt! Zeichne {one} neu.', 'Zeichne {one} einen anderen Weg oder einen längeren.',
  ),
  fr: texts(
    'On ne passe pas par-dessus la barrière. Fais-la contourner à {redo}.', 'Bravo, tu l’as contournée !', 'Contourne la barrière de {other}.',
    'Ils se chatouillent ! Donne un autre chemin à {redo}.', 'Personne ne s’est chatouillé. Bravo !',
    'Hi hi, ça chatouille ! Redessine {one} ou {two}.', 'Hi hi, ça chatouille ! Redessine {one}.', 'Donne à {one} un autre chemin, ou un plus long.',
  ),
  es: texts(
    'Por encima de la valla no se puede. Haz que {redo} la rodee.', '¡Muy bien rodeada!', 'Rodea la valla de {other}.',
    '¡Se hacen cosquillas! Dale otro camino a {redo}.', 'Nadie tuvo cosquillas. ¡Genial!',
    '¡Ji, ji, qué cosquillas! Dibuja otra vez {one} o {two}.', '¡Ji, ji, qué cosquillas! Dibuja otra vez {one}.', 'Dale a {one} otro camino, o uno más largo.',
  ),
  pt: texts(
    'Por cima da cerca não dá. Leve o {redo} em volta dela.', 'Que bela volta!', 'Dê a volta na cerca do {other}.',
    'Eles fazem cócegas um no outro! Dê outro caminho ao {redo}.', 'Ninguém sentiu cócegas. Muito bem!',
    'Hi hi, que cócegas! Desenhe de novo o {one} ou o {two}.', 'Hi hi, que cócegas! Desenhe de novo o {one}.', 'Dê ao {one} outro caminho, ou um mais longo.',
  ),
  it: texts(
    'Sopra lo steccato non si passa. Fai girare {redo} intorno.', 'Bel giro intorno!', 'Gira intorno allo steccato di {other}.',
    'Si fanno il solletico! Dai a {redo} un’altra strada.', 'Niente solletico. Bravissimi!',
    'Hi hi, che solletico! Ridisegna {one} o {two}.', 'Hi hi, che solletico! Ridisegna {one}.', 'Dai a {one} un’altra strada, o una più lunga.',
  ),
  pl: texts(
    'Nad płotkiem nie można. Niech {redo} światełko go ominie.', 'Pięknie dookoła!', 'Omiń płotek. {other} światełko go pilnuje.',
    'Łaskoczą się! Narysuj inną drogę: {redo} światełko.', 'Nikt nikogo nie połaskotał. Super!',
    'Hi hi, to łaskocze! Narysuj jeszcze raz: {one} albo {two}.', 'Hi hi, to łaskocze! Narysuj jeszcze raz: {one}.', 'Niech {one} światełko leci inną albo dłuższą drogą.',
  ),
  tr: texts(
    'Çitin üstünden geçilmez. {redo} ışığı etrafından geçir.', 'Etrafından ne güzel uçtun!', '{other} ışığın çitinin etrafından geç.',
    'Birbirlerini gıdıklıyorlar! {redo} ışığa başka bir yol çiz.', 'Kimse gıdıklanmadı. Harika!',
    'Hi hi, gıdıklanıyorlar! {one} veya {two} ışığı yeniden çiz.', 'Hi hi, gıdıklanıyorlar! {one} ışığı yeniden çiz.', '{one} ışığa başka ya da daha uzun bir yol çiz.',
  ),
  id: texts(
    'Tidak bisa lewat atas pagar. Bawa {redo} memutarinya.', 'Bagus, kamu memutarinya!', 'Putari pagar {other}.',
    'Mereka saling menggelitik! Beri {redo} jalan lain.', 'Tidak ada yang geli. Hebat!',
    'Hihi, geli! Gambar lagi {one} atau {two}.', 'Hihi, geli! Gambar lagi {one}.', 'Beri {one} jalan lain, atau yang lebih panjang.',
  ),
  ru: texts(
    'Через заборчик нельзя. Пусть {redo} огонёк его облетит.', 'Красиво облетели!', 'Облети заборчик. Его поставил {other} огонёк.',
    'Они щекочут друг друга! Пусть {redo} огонёк летит иначе.', 'Никто никого не пощекотал. Молодец!',
    'Хи-хи, щекотно! Нарисуй заново: {one} или {two}.', 'Хи-хи, щекотно! Нарисуй заново: {one}.', 'Пусть {one} огонёк летит другой дорогой или подлиннее.',
  ),
  ar: texts(
    'لا يمكن المرور فوق السياج. مرّر الضوء {redo} حوله.', 'دورة جميلة حول السياج!', 'مُرّ حول سياج الضوء {other}.',
    'إنهما يتدغدغان! أعطِ الضوء {redo} طريقًا آخر.', 'لم يتدغدغ أحد. رائع!',
    'هي هي، هذا يدغدغ! ارسم من جديد {one} أو {two}.', 'هي هي، هذا يدغدغ! ارسم من جديد {one}.', 'أعطِ الضوء {one} طريقًا آخر أو أطول.',
  ),
  hi: texts(
    'बाड़ के ऊपर से नहीं जा सकते। {redo} रोशनी को घुमाकर ले जाओ।', 'वाह, घूमकर निकल गए!', '{other} रोशनी की बाड़ से घूमकर जाओ।',
    'इन्हें गुदगुदी हो रही है! {redo} रोशनी को दूसरा रास्ता दो।', 'किसी को गुदगुदी नहीं हुई। शाबाश!',
    'ही ही, गुदगुदी! {one} या {two} रोशनी फिर से बनाओ।', 'ही ही, गुदगुदी! {one} रोशनी फिर से बनाओ।', '{one} रोशनी को दूसरा या लंबा रास्ता दो।',
  ),
  'zh-Hans': texts(
    '不能从栅栏上飞过去。让{redo}光点绕开。', '绕得真漂亮！', '绕开{other}光点的栅栏。',
    '它们在互相挠痒痒！给{redo}光点换条路。', '谁也没被挠到。真棒！',
    '嘻嘻，好痒！重新画{one}或{two}光点。', '嘻嘻，好痒！重新画{one}光点。', '给{one}光点换条路，或者画长一点。',
  ),
  ja: texts(
    'さくの うえは とおれないよ。{redo}は よけてね。', 'じょうずに よけたね！', '{other}の さくを よけてね。',
    'くすぐったいって！ {redo}は べつの みちに してね。', 'だれも くすぐったくない。すごい！',
    'ひひ、くすぐったい！ {one}か {two}を かきなおしてね。', 'ひひ、くすぐったい！ {one}を かきなおしてね。', '{one}を べつの みちか、ながい みちに してね。',
  ),
  ko: texts(
    '울타리 위로는 못 가. {redo} 불빛은 돌아가.', '멋지게 돌아갔어!', '{other} 불빛의 울타리를 돌아가.',
    '서로 간지럽대! {redo} 불빛에게 다른 길을 줘.', '아무도 간지럽지 않아. 대단해!',
    '히히, 간지러워! {one} 또는 {two} 불빛을 다시 그려 줘.', '히히, 간지러워! {one} 불빛을 다시 그려 줘.', '{one} 불빛에게 다른 길이나 더 긴 길을 줘.',
  ),
};
