let cachedProjects = [];

async function fetchfeed() {
  const content = document.getElementById("dynamic");
  content.innerHTML = "<h1>Feed</h1><p>Loading</p>";
  try {
    const response = await fetch("https://api.github.com/repos/Xty21223/Cyclee-projects/contents/projects");
    if (!response.ok) { throw new Error("Error! Please reload. The service, repository, or your wifi may be down.");}
    const items = await response.json();
    const folders = items.filter(item => item.type === "dir");
    content.innerHTML = `<h1>Feed</h1><p>Found ${folders.length} project(s).</p>`;
    await new Promise(r => setTimeout(r, 500));
    cachedProjects = await Promise.all(
    folders.map(async (folder) => {
      const mdUrl = `https://raw.githubusercontent.com/Xty21223/Cyclee-projects/main/projects/${folder.name}/main.md`;
      const mdResponse = await fetch(mdUrl);
      const mdText = await mdResponse.text(); 
    return { folderName: folder.name, rawMarkdown: mdText };
  })
);
content.innerHTML = `<h1>Feed</h1><p>Loaded ${cachedProjects.length} project(s).</p>`;
await new Promise(r => setTimeout(r, 500));
renderfeedlist(cachedProjects);
  }
  catch (error) {
    console.error("Error loading feed:", error);
    content.innerHTML = "<h1>Error!</h1><p>Please reload. The service, repository, or your wifi may be down.</p>";
  }
}

function renderfeedlist(cachedProjects) {
  const content = document.getElementById("dynamic");
  content.innerHTML = "<h1>Feed</h1><p>Rendering list...</p>";
  const projects = cachedProjects.map(project => {
    const metadata = project.rawMarkdown.split("---");
    let title = project.folderName;
    let author = "";
    let date = "";
    let tags = [];
    let description = "";
    metadata[1].split("\n").forEach(line => {
      if (line.startsWith("title:")) {
        title = line.replace("title:", "").trim();
      }
      else if (line.startsWith("author:")) {
        author = line.replace("author:", "").trim();
      }
      else if (line.startsWith("date:")) {
        date = line.replace("date:", "").trim();
      }
      // else if (line.startsWith("tags:")) {
      //   tags = line.replace("tags:", "").trim().split("[").split("]").join("").split(",").map(tag => tag.trim());
      // }
      else if (line.startsWith("description:")) {
        description = line.replace("description:", "").trim();
      }
    });
    return `<div class="project-box"><b><a href=\"javascript:renderproject('${project.folderName}')\">` + title + "</a></b><br>" + author + "<br>" + date + "<br>" + "Tags not available." + "<br>" + description + "</div>";
  });
  content.innerHTML = `<h1>Feed</h1>` + projects.join();
}