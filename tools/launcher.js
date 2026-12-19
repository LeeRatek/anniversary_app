// 「미르와 승민이의 100일 돌잔치」 앱 아이콘을 더블클릭하면 실행되는 스크립트 (macOS, JavaScript for Automation)
// make-launcher.sh 가 이 파일로 .app 을 만듦
//
// 같은 폴더의 index.html 을 크롬(없으면 엣지)의 앱 창(주소창·탭 없음)으로 열고,
// 둘 다 없으면 기본 브라우저로 엶. 앱 전용 크롬 설정을 따로 써서 평소 크롬과 섞이지 않음.
ObjC.import('Foundation');

function run() {
  const app = Application.currentApplication();
  app.includeStandardAdditions = true;

  const appPath = $.NSBundle.mainBundle.bundlePath.js; // .../미르_승민/미르와 승민이의 100일 돌잔치.app
  const folder = appPath.replace(/\/[^/]+\.app\/?$/, '');
  const index = folder + '/index.html';
  const url = 'file://' + encodeURI(index);
  const profile = $.NSHomeDirectory().js + '/Library/Application Support/MirSeungmin100';

  const q = (s) => "'" + String(s).replace(/'/g, "'\\''") + "'";

  try {
    app.doShellScript('test -f ' + q(index));
  } catch (e) {
    app.displayAlert('index.html 을 찾을 수 없어요', {
      message: '이 앱은 index.html 과 같은 폴더에 있어야 해요. 폴더 전체를 함께 옮겨 주세요.',
    });
    return;
  }

  const flags = [
    '--app=' + url,
    '--user-data-dir=' + profile,
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-crash-restore-bubble',
    '--disable-session-crashed-bubble',
    '--autoplay-policy=no-user-gesture-required',
    '--window-size=1600,900',
  ]
    .map(q)
    .join(' ');

  for (const browser of ['Google Chrome', 'Microsoft Edge']) {
    try {
      app.doShellScript('open -Ra ' + q(browser)); // 설치되어 있지 않으면 오류
    } catch (e) {
      continue;
    }
    app.doShellScript('open -na ' + q(browser) + ' --args ' + flags);
    return;
  }

  app.doShellScript('open ' + q(index));
}
