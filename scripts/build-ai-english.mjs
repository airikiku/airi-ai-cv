import { readFile, writeFile } from 'node:fs/promises';

let html = await readFile(new URL('../ai.html', import.meta.url), 'utf8');
const translations = new Map([
  ['AIで菊 愛莉の経験を探る | Airi Kiku', 'Explore Airi Kiku’s experience with AI | Airi Kiku'],
  ['菊 愛莉の公開職務経験について質問し、求人票との適合性を確認できます。', 'Ask about Airi Kiku’s public work experience and explore how it relates to a job description.'],
  ['本文へスキップ', 'Skip to content'], ['メインナビゲーション', 'Main navigation'],
  ['職務経歴', 'Experience'], ['AIに質問', 'Ask AI'], ['求人票とのマッチ', 'Job match'], ['面談予約', 'Book a meeting'],
  ['経験を、', 'Explore experience'], ['対話から知る。', 'through conversation.'],
  ['市場調査から海外事業開発、グロースまで。公開している経歴をもとに、知りたいことを質問したり、求人票との接点を確認したりできます。', 'From market research to international business development and growth. Ask about my published experience or explore how it relates to a job opening.'],
  ['AIに質問する', 'Ask a question'], ['求人票を照合する', 'Compare a job description'],
  ['どんな市場と仕事を経験したか', 'Markets and roles I have worked in'],
  ['求人票に合う経験と足りない情報', 'Relevant experience and missing evidence'],
  ['面談で深掘りしたいポイント', 'Questions worth exploring in a meeting'],
  ['回答には職務経歴の出典を表示します。', 'Answers link to their career sources.'],
  ['気になる経験を、', 'Ask about the'], ['そのまま質問。', 'experience that matters.'],
  ['公開済みの職務経歴に基づいてAIが回答します。最初の3問は登録不要です。4問目からは仕事用メールアドレスの確認が必要です。', 'AI answers using published career facts. Your first three questions need no registration. From the fourth question, please verify a work email address.'],
  ['中国市場での事業開発経験を教えてください。', 'What business development experience does Airi have in China?'],
  ['市場調査と事業判断をつないだ経験は？', 'How has Airi connected market research with business decisions?'],
  ['ユーザー獲得を改善した具体例は？', 'What are examples of improving user acquisition?'],
  ['中国市場での事業開発は？', 'Business development in China?'], ['市場調査の経験は？', 'Market research experience?'], ['グロースの具体例は？', 'Growth examples?'],
  ['AI回答は公開職務情報の要約です。採用条件や現在の稼働状況は本人との面談でご確認ください。', 'AI answers summarize public career information. Confirm hiring terms and current availability directly in a meeting.'],
  ['無料で3問', '3 questions without signup'], ['こんにちは。菊 愛莉の経歴について、知りたいことを聞いてください。', 'Hello. What would you like to know about Airi Kiku’s career?'],
  ['質問を送信', 'Send question'], ['質問', 'Question'], ['例：欧州市場への参入支援では何を担当しましたか？', 'For example: What did Airi do in European market entry?'],
  ['求人票との接点を、', 'See the connection'], ['根拠から見る。', 'to your role.'],
  ['求人票の本文を貼るか、PDF・DOCX・TXTを添付してください。役割との接点、強み、確認したい点を整理します。', 'Paste the job description or attach a PDF, DOCX, or TXT file. The report highlights relevant experience, strengths, and open questions.'],
  ['求人票の本文', 'Job description'], ['募集職種、主な職務、必須条件などを貼り付けてください。', 'Paste the role, responsibilities, and requirements here.'],
  ['求人票を添付', 'Attach job description'], ['最大2 MB', 'up to 2 MB'], ['この求人について', 'About this role'],
  ['リモート勤務は可能ですか？', 'Is remote work allowed?'], ['はい', 'Yes'], ['いいえ', 'No'], ['不明・記載なし', 'Unknown / not stated'],
  ['求人票は照合に使い、添付ファイル自体は保存しません。分析結果と入力内容の一部は記録されます。適合度は採用確率を示すものではありません。', 'The attachment is used for analysis and is not stored. The result and part of the input are logged. This assessment is not a hiring probability.'],
  ['経験との接点を確認', 'Explore the match'], ['詳しく話すなら、', 'Want to talk'], ['オンラインで。', 'in more detail?'],
  ['経歴や案件との接点を、直接お話しできます。', 'Book an online meeting to discuss the experience and the role.'],
  ['オンライン面談を予約', 'Book an online meeting'], ['予約ページの準備中です。', 'Booking page is being prepared.'],
  ['現在公開中のCVを見る', 'View the current CV'],
  ['閉じる', 'Close'], ['メールを確認して、', 'Verify your email'], ['質問を続ける。', 'to keep asking.'],
  ['4問目以降は、仕事用メールアドレスとお名前を入力し、届いたコードで確認してください。', 'From your fourth question, enter your work email and name, then verify the code we send.'],
  ['仕事用メールアドレス', 'Work email'], ['お名前', 'Name'], ['役職名', 'Job title'], ['任意', 'optional'],
  ['確認コードを送る', 'Send verification code'], ['確認コード', 'Verification code'], ['確認して続ける', 'Verify and continue'],
  ['確認後は質問を続けられます。入力した連絡先と質問・回答はサイト管理者が確認できます。', 'After verification you can continue asking. The site owner can view your contact details and questions and answers.']
]);
html = html.replace('<html lang="ja">', '<html lang="en">');
for (const [source, target] of [...translations].sort((a, b) => b[0].length - a[0].length)) html = html.replaceAll(source, target);
html = html.replaceAll('href="index.html"', 'href="en.html"');
html = html.replace('href="https://airikiku.github.io/airi-cv/"', 'href="https://airikiku.github.io/airi-cv/en.html"');
await writeFile(new URL('../ai-en.html', import.meta.url), html);
