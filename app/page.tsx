import ConfettiEffect from "./confetti";

const TABNEWS_URL = "https://www.tabnews.com.br";
const CONTENTS_API_URL = `${TABNEWS_URL}/api/v1/contents?strategy=new&page=1&per_page=1`;

export const revalidate = 3600;

async function getTotalContents(): Promise<number | null> {
  try {
    const response = await fetch(CONTENTS_API_URL, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) && total > 0 ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const total = await getTotalContents();

  return (
    <main className="wrap">
      <ConfettiEffect />
      <span className="badge">Em construção</span>
      <h1>
        Estamos reconstruindo o <em>TabNews.</em>
      </h1>
      {total !== null ? (
        <p className="count">
          <strong>{total.toLocaleString("pt-BR")}</strong> conteúdos publicados
          no TabNews, de Filipe Deschamps
        </p>
      ) : (
        <p className="count">
          Não foi possível carregar o total de conteúdos agora.
        </p>
      )}
      <a
        className="cta"
        href={TABNEWS_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Visitar o site oficial <span aria-hidden="true">↗</span>
      </a>
    </main>
  );
}
