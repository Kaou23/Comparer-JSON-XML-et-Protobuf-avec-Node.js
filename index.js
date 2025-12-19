const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');

async function run() {
    // Initialisation du type Protobuf
    const root = await protobuf.load("employee.proto");
    const Employees = root.lookupType("Employees");

    // 1. Les Données (Mes noms personnalisés)
    const data = {
        employee: [
            { id: 1, name: 'Hicham', salary: 9000 },
            { id: 2, name: 'Zakaria', salary: 22000 },
            { id: 3, name: 'Amine', salary: 23000 }
        ]
    };

    console.log("--- Début du Benchmark ---");

    // --- JSON ---
    console.time('JSON encode');
    const jsonString = JSON.stringify(data);
    fs.writeFileSync('data.json', jsonString);
    console.timeEnd('JSON encode');

    console.time('JSON decode');
    const jsonRead = fs.readFileSync('data.json', 'utf8');
    JSON.parse(jsonRead);
    console.timeEnd('JSON decode');

    // --- XML ---
    console.time('XML encode');
    const options = { compact: true, ignoreComment: true, spaces: 0 };
    // Structure exacte du cours avec concaténation manuelle
    let xmlData = "<root>\n" + convert.js2xml(data, options) + "\n</root>";
    fs.writeFileSync('data.xml', xmlData);
    console.timeEnd('XML encode');

    console.time('XML decode');
    const xmlRead = fs.readFileSync('data.xml', 'utf8');
    convert.xml2js(xmlRead, options);
    console.timeEnd('XML decode');

    // --- Protobuf ---
    console.time('Protobuf encode');
    const errMsg = Employees.verify(data);
    if (errMsg) throw Error(errMsg);

    const message = Employees.create(data);
    const buffer = Employees.encode(message).finish();
    fs.writeFileSync('data.proto', buffer);
    console.timeEnd('Protobuf encode');

    console.time('Protobuf decode');
    const protoRead = fs.readFileSync('data.proto');
    Employees.decode(protoRead);
    console.timeEnd('Protobuf decode');

    // --- Affichage des résultats de taille ---
    console.log("\n--- Comparaison des Tailles ---");
    const statsJSON = fs.statSync('data.json');
    const statsXML = fs.statSync('data.xml');
    const statsProto = fs.statSync('data.proto');

    console.log(`Taille de 'data.json' : ${statsJSON.size} octets`);
    console.log(`Taille de 'data.xml'  : ${statsXML.size} octets`);
    console.log(`Taille de 'data.proto': ${statsProto.size} octets`);

    const gain = (((statsJSON.size - statsProto.size) / statsJSON.size) * 100).toFixed(2);
    console.log(`\nGain de place Protobuf vs JSON : ${gain}%`);
}

run().catch(err => console.error(err));
