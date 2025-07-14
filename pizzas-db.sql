-- Crear la tabla Ingredients
CREATE TABLE public.ingredients (
    ing_id integer NOT NULL,
    ing_name text NOT NULL,
    ing_calories double precision NOT NULL,
    ing_state boolean NOT NULL,
    CONSTRAINT ingredients_pkey PRIMARY KEY (ing_id)
);

-- Crear la tabla Pizza
CREATE TABLE public.pizza (
    piz_id integer NOT NULL,
    piz_name text NOT NULL,
    piz_origin text NOT NULL,
    piz_state boolean NOT NULL,
    CONSTRAINT pizza_pkey PRIMARY KEY (piz_id)
);

-- Crear la tabla Pizza_Ingredients
CREATE TABLE public.pizza_ingredients (
    piz_id integer NOT NULL,
    ing_id integer NOT NULL,
    piz_ing_quantity double precision NOT NULL,
    CONSTRAINT pizza_ingredients_pkey PRIMARY KEY (piz_id, ing_id),
    CONSTRAINT fk_ing_id FOREIGN KEY (ing_id) REFERENCES public."Ingredients"(ing_id),
    CONSTRAINT fk_pz_id FOREIGN KEY (piz_id) REFERENCES public.pizza(piz_id)
);