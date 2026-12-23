"""Export a small read-only example set from the TNUT project, using the scoring rules of app.py."""
from pathlib import Path
from struct import pack,unpack
from csv import DictReader
import json

root=Path(__file__).resolve().parents[1]
base=root.parents[1]/'TieuLuan_DataScience/movie-recommendation-app'
def rows(part):
    with (base/f'tmdb_5000_{part}.csv').open(encoding='utf-8-sig') as f:
        yield from DictReader(f)
movies=list(rows('movies'))
n=len(movies)
directors={r["movie_id"]:next((p["name"] for p in json.loads(r["crew"]) if p["job"]=="Director"),'N/A') for r in rows('credits')}
assert len(directors)==n==4803 and all(m["id"] in directors for m in movies)
genres=[{g['name'] for g in json.loads(m['genres'])} for m in movies]
pop=max(float(m["popularity"]) for m in movies)

# Only the numeric float64 buffer is read. Do not execute the pickle file.
with (base/'similarity_matrix.pkl').open('rb') as f:
    header=f.read(300)
    start=header.index(b'B'+pack('<I',n*n*8))+5
    assert b'f8' in header[:start] and f.seek(0,2)-start>=8*n*n
    def row_at(i):
        f.seek(start+i*n*8)
        r=unpack('<'+str(n)+'d',f.read(n*8))
        assert abs(r[i]-1)<1e-6 and min(r)>=0 and max(r)<1.000001
        return r
    samples=[]
    for title in ["Interstellar","Inception","Spirited Away","The Martian","Toy Story","The Dark Knight","La La Land","Gravity","Titanic"]:
        i=next((i for i,m in enumerate(movies) if m["title"]==title),None)
        if i is None:continue
        scores=row_at(i)
        director=directors[movies[i]['id']]
        tops=[[],[],[]]
        for j,m in enumerate(movies):
            if j==i:continue
            cos=scores[j]
            shared=len(genres[i]&genres[j])
            same=directors[m['id']]==director and director!='N/A'
            composite=cos*0.5+float(m['popularity'])/pop*0.25+float(m['vote_average'])/10*0.25
            for ranking,score in zip(tops,[cos,cos*.6+shared*.1+.15*same,composite]):
                ranking.append((score,j))
        lists=[]
        for ranking in tops:
            choices=sorted(ranking,key=lambda x:x[0],reverse=True)[:5]
            assert all(abs(scores[j]-row_at(j)[i])<1e-7 for _,j in choices)
            lists.append([dict(title=movies[j]['title'],year=movies[j]['release_date'][:4],score=round(min(100,100*s),1)) for s,j in choices])
        print(title,[g[0]['title'] for g in lists])
        samples.append(dict(title=title,lists=lists))
(root/'src/data/movies.json').write_text(json.dumps(samples,ensure_ascii=False,indent=2),encoding='utf-8')
