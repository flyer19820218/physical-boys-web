/* 血管網 → 一張連續曲面（八叉樹 dual contouring）。
 * 輸入（二進位）：int nPiece,nTube,nPair；piece{float a[3],ra,b[3],rb,ox0,ox1;int tube}；tube{int group;float wall}；pair{int i,j}（端點真的相接的兩條管）
 * 場：每條管＝沿中心線的圓錐距離；相接的管用「看夾角的平滑聯集」（同方向不鼓包、有夾角才長出圓角），不相接的只取最小值。
 * 輸出：int nv,nt；頂點{float p[3],n[3],r,ox,wall,w;int ga,gb}；int tri[3] */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{float a[3],ra,b[3],rb,o0,o1;int tube;}Piece; typedef struct{int group;float wall;}Tube;
static Piece*P;static Tube*T;static int NP,NT,NPR;static float COARSE,KF;static float ROOT0[3],ROOTS;
typedef struct{unsigned long long k;}Pr;static unsigned long long*PH;static int PHN;
static int conn(int i,int j){if(i>j){int t=i;i=j;j=t;}unsigned long long k=((unsigned long long)i<<32|j)+1;unsigned h=(unsigned)((k*11400714819323198485ull)>>40)%PHN;while(PH[h]){if(PH[h]==k)return 1;h=(h+1)%PHN;}return 0;}
static void addp(int i,int j){if(i>j){int t=i;i=j;j=t;}unsigned long long k=((unsigned long long)i<<32|j)+1;unsigned h=(unsigned)((k*11400714819323198485ull)>>40)%PHN;while(PH[h]){if(PH[h]==k)return;h=(h+1)%PHN;}PH[h]=k;}
static inline float pd(const Piece*q,const float*x,float*g,float*rr,float*oo){float ab[3]={q->b[0]-q->a[0],q->b[1]-q->a[1],q->b[2]-q->a[2]},ax[3]={x[0]-q->a[0],x[1]-q->a[1],x[2]-q->a[2]};
 float L=ab[0]*ab[0]+ab[1]*ab[1]+ab[2]*ab[2],t=L>0?(ab[0]*ax[0]+ab[1]*ax[1]+ab[2]*ax[2])/L:0;t=t<0?0:t>1?1:t;float v[3]={ax[0]-ab[0]*t,ax[1]-ab[1]*t,ax[2]-ab[2]*t};float d=sqrtf(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]),r=q->ra+(q->rb-q->ra)*t;
 if(g){float s=1/(d+1e-12f);g[0]=v[0]*s;g[1]=v[1]*s;g[2]=v[2]*s;}if(rr)*rr=r;if(oo)*oo=q->o0+(q->o1-q->o0)*t;return d-r;}
#define MT 24
typedef struct{int tube;float d,g[3],r,ox;}TH;
/* 每條管取最近的一小段；回傳管數 */
static int gather(const int*c,int n,const float*x,TH*h,float range){int m=0;for(int i=0;i<n;i++){const Piece*q=P+c[i];float g[3],r,o;float d=pd(q,x,g,&r,&o);int j=0;for(;j<m;j++)if(h[j].tube==q->tube)break;
  if(j<m){if(d<h[j].d){h[j].d=d;memcpy(h[j].g,g,12);h[j].r=r;h[j].ox=o;}}else if(m<MT){h[m].tube=q->tube;h[m].d=d;memcpy(h[m].g,g,12);h[m].r=r;h[m].ox=o;m++;}else{int w=0;for(j=1;j<m;j++)if(h[j].d>h[w].d)w=j;if(d<h[w].d){h[w].tube=q->tube;h[w].d=d;memcpy(h[w].g,g,12);h[w].r=r;h[w].ox=o;}}}
 return m;}
static float field(const int*c,int n,const float*x,TH*h,int*mm,int*best){int m=gather(c,n,x,h,0),b=0;for(int i=1;i<m;i++)if(h[i].d<h[b].d)b=i;float F=h[b].d,sum=0;
 for(int i=0;i<m;i++)if(i!=b&&conn(h[i].tube,h[b].tube)){float rm=h[i].r<h[b].r?h[i].r:h[b].r,k=KF*rm;float dt=h[i].d-h[b].d;if(dt>=k)continue;float dot=h[i].g[0]*h[b].g[0]+h[i].g[1]*h[b].g[1]+h[i].g[2]*h[b].g[2];
  float s=(1-dot)/0.75f;s=s>1?1:s<0?0:s;s=s*s*(3-2*s);float q=(k-dt)/k;float bu=q*q*q*k*(1.f/6)*1.5f*s;sum+=bu;}
 float cap=.55f*h[b].r*KF;if(sum>cap)sum=cap;if(mm)*mm=m;if(best)*best=b;return F-sum;}
typedef struct Nd{int ch;/*first child or -1*/int v;unsigned char sg,leaf;}Nd;static Nd*N;static long NN,NC;
typedef struct{float p[3],n[3],r,ox,wall,w;int ga,gb;}Vx;static Vx*VX;static long NV,VC;static int*TR;static long NTR,TC;
static const int EV[12][2]={{0,4},{1,5},{2,6},{3,7},{0,2},{1,3},{4,6},{5,7},{0,1},{2,3},{4,5},{6,7}};
static long newn(){if(NN+8>NC){NC*=2;N=realloc(N,NC*sizeof(Nd));}long k=NN;NN+=8;return k;}
static void leafv(Nd*nd,const float*o,float s,const int*c,int n){float cr[8][3],f[8];TH h[MT];nd->sg=0;for(int i=0;i<8;i++){cr[i][0]=o[0]+((i>>2)&1)*s;cr[i][1]=o[1]+((i>>1)&1)*s;cr[i][2]=o[2]+(i&1)*s;f[i]=field(c,n,cr[i],h,0,0);if(f[i]<0)nd->sg|=1<<i;}
 nd->leaf=1;nd->v=-1;if(nd->sg==0||nd->sg==255)return;float p[3]={0,0,0};int k=0;for(int e=0;e<12;e++){int a=EV[e][0],b=EV[e][1];if((f[a]<0)!=(f[b]<0)){float t=f[a]/(f[a]-f[b]);for(int j=0;j<3;j++)p[j]+=cr[a][j]+(cr[b][j]-cr[a][j])*t;k++;}}
 for(int j=0;j<3;j++)p[j]/=k;float g[3];int m,b;float F=0;for(int it=0;it<5;it++){F=field(c,n,p,h,&m,&b);float e=.04f*h[b].r;for(int j=0;j<3;j++){float q[3]={p[0],p[1],p[2]};TH h2[MT];q[j]+=e;float u=field(c,n,q,h2,0,0);q[j]-=2*e;float w=field(c,n,q,h2,0,0);g[j]=(u-w)/(2*e);}
  float L=g[0]*g[0]+g[1]*g[1]+g[2]*g[2];if(L<.05f)break;float st=F/L;float mx=.4f*s;if(st>mx)st=mx;if(st<-mx)st=-mx;if(it<4){for(int j=0;j<3;j++){p[j]-=g[j]*st;float lo=o[j]-.15f*s,hi=o[j]+1.15f*s;if(p[j]<lo)p[j]=lo;if(p[j]>hi)p[j]=hi;}}}
 F=field(c,n,p,h,&m,&b);/* 法線用較寬的差分：小摺痕也順 */float e=.16f*h[b].r;for(int j=0;j<3;j++){float q[3]={p[0],p[1],p[2]};TH h2[MT];q[j]+=e;float u=field(c,n,q,h2,0,0);q[j]-=2*e;float w=field(c,n,q,h2,0,0);g[j]=u-w;}
 float L=sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2])+1e-20f;if(NV+1>VC){VC*=2;VX=realloc(VX,VC*sizeof(Vx));}Vx*v=VX+NV;memcpy(v->p,p,12);for(int j=0;j<3;j++)v->n[j]=g[j]/L;
 /* 每個群組先在組內加權平均，組的份量＝組裡最近那條管（取最大，不加總）：很多條微血管接在同一條靜脈上時，靜脈壁才不會被「人多勢眾」標成微血管 */
 float W=0,ro=0,ox=0,wa=0;float gw[MT],nw[MT],sw[MT],sr[MT],so[MT],sa[MT];int gi[MT],ng=0;for(int i=0;i<m;i++){if(i!=b&&!conn(h[i].tube,h[b].tube))continue;float w=expf(-(h[i].d-h[b].d)/(.45f*h[b].r)),w2=expf(-(h[i].d-h[b].d)/(1.1f*h[b].r));if(w<.01f)continue;
  int G=T[h[i].tube].group,q=0;for(;q<ng;q++)if(gi[q]==G)break;if(q==ng){gi[ng]=G;gw[ng]=nw[ng]=sw[ng]=sr[ng]=so[ng]=sa[ng]=0;ng++;}sw[q]+=w;sr[q]+=w*h[i].r;so[q]+=w*h[i].ox;sa[q]+=w*T[h[i].tube].wall;if(w>nw[q])nw[q]=w;if(w2>gw[q])gw[q]=w2;}
 for(int q=0;q<ng;q++){float k=nw[q]/sw[q];W+=nw[q];ro+=k*sr[q];ox+=k*so[q];wa+=k*sa[q];}
 v->r=ro/W;v->ox=ox/W;v->wall=wa/W;int A=0;for(int i=1;i<ng;i++)if(gw[i]>gw[A])A=i;int B=-1;for(int i=0;i<ng;i++)if(i!=A&&(B<0||gw[i]>gw[B]))B=i;v->ga=gi[A];v->gb=B<0?gi[A]:gi[B];v->w=B<0?0:gw[B]/(gw[A]+gw[B]);nd->v=NV++;}
static int build(long id,const float*o,float s,const int*c,int n){float ct[3]={o[0]+s/2,o[1]+s/2,o[2]+s/2},hd=s*.8661f;float*d=malloc(4*n);float dm=1e9;for(int i=0;i<n;i++){float r;d[i]=pd(P+c[i],ct,0,&r,0);if(d[i]<dm)dm=d[i];}
 float km=0,rmin=1e9;for(int i=0;i<n;i++){float r=P[c[i]].ra>P[c[i]].rb?P[c[i]].ra:P[c[i]].rb;if(d[i]<dm+2*hd+KF*r&&r>km)km=r;}
 if(dm-.55f*KF*km>hd||dm<-hd){N[id].leaf=1;N[id].v=-1;N[id].ch=-1;N[id].sg=dm<0?255:0;free(d);return 0;}
 int*k=malloc(4*n),m=0;for(int i=0;i<n;i++){float ra=P[c[i]].ra,rb=P[c[i]].rb,r=ra>rb?ra:rb,rl=ra<rb?ra:rb;if(d[i]<=dm+2*hd+KF*(r<km?r:km)*1.05f)k[m++]=c[i];if(d[i]<hd*1.02f+.2f*rl&&d[i]>-hd&&rl<rmin)rmin=rl;}free(d);
 if(rmin>1e8)rmin=km;
 if(s<=COARSE*rmin){N[id].ch=-1;leafv(N+id,o,s,k,m);free(k);return 0;}
 long f=newn();N[id].ch=f;N[id].leaf=0;for(int i=0;i<8;i++){float q[3]={o[0]+((i>>2)&1)*s/2,o[1]+((i>>1)&1)*s/2,o[2]+(i&1)*s/2};build(f+i,q,s/2,k,m);}free(k);return 0;}
static const int cF[12][3]={{0,4,0},{1,5,0},{2,6,0},{3,7,0},{0,2,1},{4,6,1},{1,3,1},{5,7,1},{0,1,2},{2,3,2},{4,5,2},{6,7,2}},cE[6][5]={{0,1,2,3,0},{4,5,6,7,0},{0,4,1,5,1},{2,6,3,7,1},{0,2,4,6,2},{1,3,5,7,2}};
static const int fF[3][4][3]={{{4,0,0},{5,1,0},{6,2,0},{7,3,0}},{{2,0,1},{6,4,1},{3,1,1},{7,5,1}},{{1,0,2},{3,2,2},{5,4,2},{7,6,2}}};
static const int fE[3][4][6]={{{1,4,0,5,1,1},{1,6,2,7,3,1},{0,4,6,0,2,2},{0,5,7,1,3,2}},{{0,2,3,0,1,0},{0,6,7,4,5,0},{1,2,0,6,4,2},{1,3,1,7,5,2}},{{1,1,0,3,2,0},{1,5,4,7,6,0},{0,1,5,0,4,1},{0,3,7,2,6,1}}};
static const int eE[3][2][5]={{{3,2,1,0,0},{7,6,5,4,0}},{{5,1,4,0,1},{7,3,6,2,1}},{{6,4,2,0,2},{7,5,3,1,2}}},pE[3][4]={{3,2,1,0},{7,5,6,4},{11,10,9,8}};
static void tri(int a,int b,int c){if(a==b||b==c||a==c)return;if(NTR+1>TC){TC*=2;TR=realloc(TR,TC*12);}TR[NTR*3]=a;TR[NTR*3+1]=b;TR[NTR*3+2]=c;NTR++;}
static void edgep(long*n,int*dep,int dir){int L=1;for(int i=0;i<4;i++)if(!N[n[i]].leaf)L=0;if(L){int mx=-1,mi=0;int id[4],sc[4];int flip=0;for(int i=0;i<4;i++){int e=pE[dir][i],m1=(N[n[i]].sg>>EV[e][0])&1,m2=(N[n[i]].sg>>EV[e][1])&1;if(dep[i]>mx){mx=dep[i];mi=i;flip=m1!=0;}id[i]=N[n[i]].v;sc[i]=m1!=m2;}
  if(!sc[mi])return;for(int i=0;i<4;i++)if(id[i]<0)return;if(!flip){tri(id[0],id[1],id[3]);tri(id[0],id[3],id[2]);}else{tri(id[0],id[3],id[1]);tri(id[0],id[2],id[3]);}return;}
 for(int i=0;i<2;i++){long e[4];int dd[4];for(int j=0;j<4;j++){if(N[n[j]].leaf){e[j]=n[j];dd[j]=dep[j];}else{e[j]=N[n[j]].ch+eE[dir][i][j];dd[j]=dep[j]+1;}}edgep(e,dd,eE[dir][i][4]);}}
static void facep(long*n,int*dep,int dir){if(N[n[0]].leaf&&N[n[1]].leaf)return;for(int i=0;i<4;i++){long f[2];int dd[2];for(int j=0;j<2;j++){if(N[n[j]].leaf){f[j]=n[j];dd[j]=dep[j];}else{f[j]=N[n[j]].ch+fF[dir][i][j];dd[j]=dep[j]+1;}}facep(f,dd,fF[dir][i][2]);}
 static const int od[2][4]={{0,0,1,1},{0,1,0,1}};for(int i=0;i<4;i++){const int*o=od[fE[dir][i][0]];long e[4];int dd[4];for(int j=0;j<4;j++){if(N[n[o[j]]].leaf){e[j]=n[o[j]];dd[j]=dep[o[j]];}else{e[j]=N[n[o[j]]].ch+fE[dir][i][1+j];dd[j]=dep[o[j]]+1;}}edgep(e,dd,fE[dir][i][5]);}}
static void cellp(long n,int dep){if(N[n].leaf)return;long c=N[n].ch;for(int i=0;i<8;i++)cellp(c+i,dep+1);for(int i=0;i<12;i++){long f[2]={c+cF[i][0],c+cF[i][1]};int d[2]={dep+1,dep+1};facep(f,d,cF[i][2]);}
 for(int i=0;i<6;i++){long e[4]={c+cE[i][0],c+cE[i][1],c+cE[i][2],c+cE[i][3]};int d[4]={dep+1,dep+1,dep+1,dep+1};edgep(e,d,cE[i][4]);}}
int main(int c,char**v){COARSE=atof(v[3]);KF=atof(v[4]);FILE*f=fopen(v[1],"rb");int hd[3];fread(hd,4,3,f);NP=hd[0];NT=hd[1];NPR=hd[2];P=malloc(NP*sizeof(Piece));fread(P,sizeof(Piece),NP,f);T=malloc(NT*sizeof(Tube));fread(T,sizeof(Tube),NT,f);PHN=NPR*4+17;PH=calloc(PHN,8);for(int i=0;i<NPR;i++){int p[2];fread(p,4,2,f);addp(p[0],p[1]);}fclose(f);
 float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9};for(int i=0;i<NP;i++)for(int j=0;j<3;j++){float r=P[i].ra>P[i].rb?P[i].ra:P[i].rb;float a=P[i].a[j],b=P[i].b[j];float l=(a<b?a:b)-r*1.5f,h=(a>b?a:b)+r*1.5f;if(l<lo[j])lo[j]=l;if(h>hi[j])hi[j]=h;}
 float s=0;for(int j=0;j<3;j++)if(hi[j]-lo[j]>s)s=hi[j]-lo[j];s*=1.013f;for(int j=0;j<3;j++)lo[j]-=.0061f*s;NC=1<<20;N=malloc(NC*sizeof(Nd));VC=1<<18;VX=malloc(VC*sizeof(Vx));TC=1<<19;TR=malloc(TC*12);NN=8;int*all=malloc(4*NP);for(int i=0;i<NP;i++)all[i]=i;build(0,lo,s,all,NP);cellp(0,0);
 f=fopen(v[2],"wb");int o[2]={(int)NV,(int)NTR};fwrite(o,4,2,f);fwrite(VX,sizeof(Vx),NV,f);fwrite(TR,12,NTR,f);fclose(f);fprintf(stderr,"nodes %ld verts %ld tris %ld\n",NN,NV,NTR);return 0;}
