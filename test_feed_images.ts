
async function testFeedImages() {
    try {
        const res = await fetch('http://localhost:5000/api/leads/public-leads?limit=5');
        const data = await res.json();
        console.log("Checking Image Properties:");
        data.forEach((d: any) => {
            console.log(`[${d.title}]`);
            console.log(` - image_url: ${d.image_url}`);
            console.log(` - media[] count: ${d.media ? d.media.length : 0}`);
            if (d.media && d.media.length > 0) {
                console.log(` - media[0].file_path: ${d.media[0].file_path}`);
            }
        });
    } catch (e) {
        console.error(e);
    }
}
testFeedImages();
