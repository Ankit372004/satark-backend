
async function testImage() {
    try {
        const url = 'http://localhost:5000/uploads/wanted_vicky_don_1768121890470.png';
        const res = await fetch(url);
        console.log(`Checking ${url}`);
        console.log(`Status: ${res.status} ${res.statusText}`);
        if (res.ok) {
            console.log("SUCCESS: Image is accessible.");
        } else {
            console.log("FAILURE: Image is not accessible.");
        }
    } catch (e) {
        console.error(e);
    }
}
testImage();
