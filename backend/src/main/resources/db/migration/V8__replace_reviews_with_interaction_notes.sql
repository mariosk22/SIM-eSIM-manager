DROP TABLE IF EXISTS phone_reviews;

CREATE TABLE interaction_notes (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    sim_card_id BIGINT REFERENCES sim_cards(id) ON DELETE SET NULL,
    type VARCHAR(20) NOT NULL,
    subject VARCHAR(120) NOT NULL,
    note VARCHAR(2000) NOT NULL,
    outcome VARCHAR(20),
    follow_up_at TIMESTAMP,
    created_by VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP
);

CREATE INDEX idx_interaction_notes_customer_id ON interaction_notes(customer_id);
CREATE INDEX idx_interaction_notes_sim_card_id ON interaction_notes(sim_card_id);
CREATE INDEX idx_interaction_notes_created_at ON interaction_notes(created_at);

INSERT INTO interaction_notes (customer_id, sim_card_id, type, subject, note, outcome, follow_up_at, created_by, created_at, updated_at)
SELECT c.id, s.id, 'CALL', 'Ponuka nového tarifu',
       'Zákazník volal ohľadom drahšieho paušálu. Ponúknutý upgrade na vyšší dátový balík so zľavou 10 % na 12 mesiacov.',
       'FOLLOW_UP', NOW() + INTERVAL '7 days', 'admin', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
FROM customers c
LEFT JOIN sim_cards s ON s.iccid = '8944102407562750932'
WHERE c.email = 'jan.novak@example.sk';

INSERT INTO interaction_notes (customer_id, sim_card_id, type, subject, note, outcome, follow_up_at, created_by, created_at, updated_at)
SELECT c.id, s.id, 'OFFER', 'eSIM aktivácia',
       'Zákazníčke bol vysvetlený postup aktivácie eSIM profilu. Potvrdila, že si profil naskenuje doma.',
       'RESOLVED', NULL, 'admin', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
FROM customers c
LEFT JOIN sim_cards s ON s.iccid = '8944102209881201946'
WHERE c.email = 'maria.kovacova@example.sk';

INSERT INTO interaction_notes (customer_id, sim_card_id, type, subject, note, outcome, follow_up_at, created_by, created_at, updated_at)
SELECT c.id, s.id, 'COMPLAINT', 'Reklamácia fakturácie',
       'Zákazník nahlásil nezrovnalosť na faktúre. Dohodnuté spätné zavolanie po kontrole účtu.',
       'FOLLOW_UP', NOW() + INTERVAL '2 days', 'admin', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '5 hours'
FROM customers c
LEFT JOIN sim_cards s ON s.iccid = '8944107580333288218'
WHERE c.email = 'peter.horvath@example.sk';
