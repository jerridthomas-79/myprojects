# myprojects

All of JT's recent projects in one place. Each folder came from its own repo, with its full commit history kept.

| Folder | Project | Came from |
|---|---|---|
| `wesmath/` | Boffy Math Quest | WesMath |
| `weirdlings/` | Weirdlings | weirdlings |
| `splashzone/` | Splash Zone (Battleship) | splashzone |
| `contactsonar/` | Contact Sonar | contactsonar |
| `erf/` | Find Your Flavor · East River Farms | erf |
| `aiwidget/` | AiWidget | aiwidget |
| `lightline/` | Lightline | lightline |
| `mylife/` | MyLife (Contact Sonar story, planning) | MyLife |
| `dadapp/` | Dad App (kids' chore checklist) | dadapp |
| `mygames/` | Game Night Voter, Slide & Merge, Boombox, Now Playing, Aircombat, Boffymania | mygames |

With GitHub Pages on, each project lives at `https://jerridthomas-79.github.io/myprojects/<folder>/`.

## Adding a project

Put the new project in its own folder (or under `mygames/`) with an `index.html`, then push to `main`. A GitHub Action reruns `scripts/build-index.py` and adds the project to the landing page, newest first. The link name comes from the page's `<title>`. To rename a link or hide a folder, edit `projects.json`.
