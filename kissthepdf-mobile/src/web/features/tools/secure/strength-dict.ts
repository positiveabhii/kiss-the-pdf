// Copied from kissthepdf-web/src/features/tools/secure/strength-dict.ts by scripts/sync-from-web.mjs (source sha256 62f34d958ee9).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * A small bundled list for the password strength checker, roughly in order
 * of how often each entry turns up in leaked-password studies, followed by
 * common English words and first names people build passwords from. Written
 * for this tool; it is a sample of the patterns attackers try first, not an
 * exhaustive breach list. Rank (position + 1) is used as a guess count.
 */
const PASSWORDS = `123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon 123123 baseball abc123 football monkey
letmein 696969 shadow master 666666 qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 121212 000000
qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm asdfgh hunter buster soccer harley batman andrew tigger sunshine iloveyou
2000 charlie robert thomas hockey ranger daniel starwars klaster 112233 george computer michelle jessica pepper 1111 zxcvbn 555555
11111111 131313 freedom 777777 pass maggie 159753 aaaaaa ginger princess joshua cheese amanda summer love ashley nicole chelsea
biteme matthew access yankees 987654321 dallas austin thunder taylor matrix minecraft william corvette hello martin heather secret
merlin diamond 1234qwer gfhjkm hammer silver 222222 88888888 anthony justin test bailey q1w2e3r4t5 patrick internet scooter orange
11111 golfer cookie richard samantha bigdog guitar jackson whatever mickey chicken sparky snoopy maverick phoenix camaro peanut
morgan welcome falcon cowboy ferrari samsung andrea smokey steelers joseph mercedes dakota arsenal eagles melissa boomer booboo
spider nascar monster tigers yellow xxxxxx 123123123 gateway marina diablo bulldog qwer1234 compaq purple banana junior
hannah 123654 porsche lakers iceman money cowboys 987654 london tennis 999999 ncc1701 coffee scooby 0000 miller boston q1w2e3r4
brandon yamaha chester mother forever johnny edward 333333 oliver redsox player nikita knight fender barney midnight please brandy
chicago badboy slayer rangers charles angel flower bigdaddy rabbit wizard jasper enter rachel chris steven winner adidas
victoria natasha 1q2w3e4r jasmine winter prince marine ghbdtn fishing cocacola casper james 232323 raiders 888888 marlboro
gandalf asdfasdf crystal 87654321 12344321 golden 8675309 qwerty123 password1 password123 admin admin123 root toor changeme
default guest login passw0rd p@ssword p@ssw0rd welcome1 abc123456 iloveyou1 qwe123 1q2w3e 123abc letmein1 monkey1 dragon1
sunshine1 football1 baseball1 superman1 princess1 trustno1 starwars1 zaq12wsx asdf1234 qwertz azerty 1qazxsw2 qazwsxedc
asdfghjkl zxcvbnm1 india india123 krishna sairam omsairam ganesh hanuman jaishriram bharat mumbai delhi chennai kolkata
bangalore hyderabad pune cricket sachin dhoni virat kohli rahul priya pooja neha rohit amit sandeep deepak suresh ramesh
mahesh ganesh123 lakshmi saibaba shivshakti jaihind indian 786786 786 iloveu loveyou lovely sweety sweetheart baby babygirl
angel1 jesus christ blessed faith hope trinity heaven god godisgood friends family mylove myspace facebook google youtube
instagram twitter apple microsoft windows linux ubuntu pokemon naruto goku dragonball ninja samurai zelda mario sonic
`;

const WORDS = `the be to of and in that have it for not on with he as you do at this but his by from they we say her she or
an will my one all would there their what so up out if about who get which go me when make can like time no just him know take
people into year your good some could them see other than then now look only come its over think also back after use two how our
work first well way even new want because any these give day most us life world house home school family friend money car phone
water fire earth wind light dark night morning summer winter spring autumn sun moon star sky blue red green black white yellow
pink gold silver happy smile music dance party sweet honey sugar candy cookie apple orange lemon mango cherry berry peach banana
coffee pizza chocolate secret private personal office business company manager admin system server database network computer
laptop mobile internet online website email account login access welcome hello goodbye thanks please sorry dream magic power
energy fast speed rocket space planet ocean river mountain forest garden flower tree rose lily tiger lion eagle wolf bear shark
horse dog cat puppy kitty bird fish monkey dragon unicorn angel devil ghost zombie hunter warrior soldier killer king queen prince
princess knight lord master doctor teacher student baby girl boy man woman lady mother father sister brother daughter son wife
husband love lover kiss heart soul mind body life death war peace freedom liberty justice victory winner champion hero legend
football soccer cricket tennis hockey baseball basketball golf boxing racing chess game player gamer january february march april
may june july august september october november december monday tuesday wednesday thursday friday saturday sunday
correct horse battery staple letter number change update company spring2024 summer2024 winter2024 autumn2024
`;

const NAMES = `james john robert michael william david richard joseph thomas charles christopher daniel matthew anthony mark donald
steven paul andrew joshua kenneth kevin brian george timothy ronald edward jason jeffrey ryan jacob gary nicholas eric jonathan
stephen larry justin scott brandon benjamin samuel gregory alexander frank patrick raymond jack dennis jerry tyler aaron jose adam
henry nathan douglas zachary peter kyle noah ethan jeremy walter christian keith roger terry austin sean gerald carl harold dylan
arthur lawrence jordan jesse bryan billy bruce gabriel joe logan alan juan albert willie elijah wayne randy vincent mason roy ralph
bobby russell bradley philip eugene mary patricia jennifer linda elizabeth barbara susan jessica sarah karen lisa nancy betty sandra
margaret ashley kimberly emily donna michelle carol amanda melissa deborah stephanie dorothy rebecca sharon laura cynthia amy
kathleen angela shirley brenda emma anna pamela nicole samantha katherine christine helen debra rachel carolyn janet maria
catherine heather diane olivia julie joyce victoria ruth virginia lauren kelly christina joan evelyn judith andrea hannah megan
cheryl jacqueline martha madison teresa gloria sara janice ann kathryn abigail sophia frances jean alice judy isabella julia grace
amber denise danielle marilyn beverly charlotte natalie theresa diana brittany doris kayla alexis lori aarav vivaan aditya vihaan
arjun sai reyansh ayaan krishna ishaan ananya diya saanvi aadhya pari anika navya myra sara riya aisha fatima mohammed ali ahmed
omar hassan wei li zhang wang chen yuki hiro carlos luis miguel pedro sofia lucia valentina diego mateo
`;

const split = (s: string) => s.split(/\s+/).filter(Boolean);

/** word → rank (1 = most common). First occurrence wins. */
export const STRENGTH_RANKS: ReadonlyMap<string, number> = (() => {
  const m = new Map<string, number>();
  for (const w of [...split(PASSWORDS), ...split(WORDS), ...split(NAMES)]) if (!m.has(w)) m.set(w, m.size + 1);
  return m;
})();
