import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises'

const hostname = '127.0.0.1';
const port = 3000;
const db = new DatabaseSync('data.db');
const rateLimits = new Map();
const MAX_REQUESTS = 2;
const WINDOW_MS = 60 * 1000;

db.exec(`
  CREATE TABLE IF NOT EXISTS submissionData(
  numbers INTEGER PRIMARY KEY CHECK(numbers BETWEEN 0 AND 1000),
  count INTEGER
  ) STRICT
`);

/*db.exec(`DELETE FROM submissionData`);*/

function isRateLimited(ip){
  const currentTime = Date.now();
  const entry = rateLimits.get(ip);

  if (entry === undefined || currentTime - entry.startTime >= WINDOW_MS) {
    rateLimits.set(ip, {
      count: 1,
      startTime: currentTime
    });

    return false;
  }

  if (entry.count >= MAX_REQUESTS)
    return true;

  entry.count++;
  return false;
}

async function sendFile(res, path, contentType){
  try {
    res.statusCode = 200;
    res.setHeader("Content-Type", contentType);
    res.end(await readFile(path));    
  } catch (error) {
    console.log(error);
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Internal Server Error!");    
  }
}

function storeNumberToDatabase(number){
  try {
    const insert = db.prepare(`
      INSERT INTO submissionData (numbers, count)
      VALUES (?, 1)
      ON CONFLICT(numbers)
      DO UPDATE SET count = count + 1
    `);
    insert.run(number);
    console.log("success");
    return true;
  } catch (error) {
    console.log(`Failed to store number to the database!\n${error}`);
    return false;
  }
}

function getDistributionStats(){
  try {
    const distributionStats = db.prepare(`
      SELECT SUM(count) AS totalCount
      FROM submissionData
      WHERE numbers >= ? AND numbers <= ?
    `);
    const result = [];

    result.push(distributionStats.get(0, 200).totalCount);
    result.push(distributionStats.get(201, 400).totalCount);
    result.push(distributionStats.get(401, 600).totalCount);
    result.push(distributionStats.get(601, 800).totalCount);
    result.push(distributionStats.get(801, 1000).totalCount);

    console.log(result);
    return result;    
  } catch (error) {
    console.log(`Failed to retrive data from the database!\n${error}`);
    return null;    
  }
}
function validateNumber(number){
  if (Number.isInteger(number) && number >= 0 && number <= 1000)
    return true;
  else
    return false;
}

const server = createServer((req, res) => {
  let body = [];
  
  req.on("error", (err) => {
    console.error(err);
    res.statusCode = 400;
    res.end();
  });
  res.on("error", (err) => {
    console.error(err);
  })

  if (req.method === "GET") {
    if (req.url === '/') {
      sendFile(res, "./public/index.html", "text/html; charset=utf-8");
    } else if (req.url === "/style.css") {
      sendFile(res, "./public/style.css", "text/css; charset=utf-8");
    } else if (req.url === "/script.js") {
      sendFile(res, "./public/script.js", "text/javascript; charset=utf-8");
    } else if (req.url === "/api/stats") {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(getDistributionStats()));
    }

  } else if (req.method === "POST" && req.url === "/api/submit") {
    const ip = req.socket.remoteAddress;
    if (isRateLimited(ip)) {
      res.statusCode = 429;
      res.setHeader("Content-Type", "text/plain");
      res.end("Too Many Requests!");
      return;
    }

    req.on("data", (chunk) => { // this part will store req body in body array
      body.push(chunk);
    })
    .on("end", () => {
      body = Buffer.concat(body).toString();
      console.log("request stream ended");

      body = JSON.parse(body);
      const numberValue = body.number;

      if (validateNumber(numberValue) && storeNumberToDatabase(numberValue)) {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({submittedNumber: numberValue}));
      } else {
        res.statusCode = 500;
        res.end();
      }
    });
    
  } else {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({error: "This route does not exist!"}));
  }
});

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});