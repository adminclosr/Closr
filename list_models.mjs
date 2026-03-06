const API_KEY = 'AIzaSyD3s6upMAr-OMLb3RPOpbxw84Xobgpyxy0';

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        import('fs').then(fs => fs.writeFileSync('models.json', JSON.stringify(data, null, 2)));
    } catch (err) {
        console.error(err);
    }
}
listModels();
