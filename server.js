import express from 'express';
import MetaApi from 'metaapi.cloud-sdk';
import { fileURLToPath } from 'url';
import path from 'path';

const { METAAPI_TOKEN, METAAPI_ACCOUNT_ID, DISPLAY_NAME = 'مستخدم', BRAND_NAME = 'لوحة التحكم' } = process.env;
if (!METAAPI_TOKEN || !METAAPI_ACCOUNT_ID) {
  console.error('ضع METAAPI_TOKEN و METAAPI_ACCOUNT_ID في متغيرات البيئة');
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.static(path.join(__dirname, 'public')));

let conn = null;
let cache = { data: null, at: 0, error: null };

async function connect() {
  const api = new MetaApi(METAAPI_TOKEN);
  const account = await api.metatraderAccountApi.getAccount(METAAPI_ACCOUNT_ID);
  if (account.state !== 'DEPLOYED') await account.deploy();
  await account.waitConnected();
  conn = account.getRPCConnection();
  await conn.connect();
  await conn.waitSynchronized();
  console.log('متصل بحساب MT5');
}

async function snapshot() {
  const info = await conn.getAccountInformation();
  const positions = await conn.getPositions();
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const res = await conn.getDealsByTimeRange(start, new Date());
  const closed = (res.deals || []).filter(d => d.entryType === 'DEAL_ENTRY_OUT');
  const sum = d => (d.profit || 0) + (d.commission || 0) + (d.swap || 0);
  const todayProfit = closed.reduce((a, d) => a + sum(d), 0);
  const floating = positions.reduce((a, p) => a + (p.profit || 0), 0);
  return {
    name: DISPLAY_NAME,
    brand: BRAND_NAME,
    login: String(info.login || '').replace(/.(?=.{3})/g, '•'), // إخفاء الرقم
    balance: info.balance,
    equity: info.equity,
    floating,
    todayProfit,
    openTrades: positions.length,
    trades: closed.slice(-20).reverse().map(d => ({
      symbol: d.symbol, type: d.type, profit: sum(d), time: d.time
    })),
    updatedAt: new Date().toISOString()
  };
}

async function refresh() {
  try {
    if (!conn) await connect();
    cache = { data: await snapshot(), at: Date.now(), error: null };
  } catch (e) {
    console.error('خطأ:', e.message);
    cache.error = e.message;
    conn = null; // إعادة الاتصال في المرة القادمة
  }
}

refresh();
setInterval(refresh, 15000); // كل 15 ثانية، حتى لا نتعدى حدود ميتا ايبي

app.get('/api/account', (_req, res) => {
  if (!cache.data) return res.status(503).json({ error: 'جاري الاتصال بالحساب...' });
  res.json({ ...cache.data, stale: Date.now() - cache.at > 60000 });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('يعمل على المنفذ ' + port));
