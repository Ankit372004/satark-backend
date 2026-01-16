
async function testFetch() {
    try {
        const res = await fetch('http://localhost:5000/api/leads/public-leads?limit=20');
        const data = await res.json();
        console.log(`Fetched ${data.length} items from Public Feed.`);
        data.forEach((d: any) => console.log(`- [${d.priority}] ${d.title} (${d.status})`));
    } catch (e) {
        console.error(e);
    }
}
testFetch();
