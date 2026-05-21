<?php

namespace App\Support;

class FakePostSample
{
    /**
     * @var list<string>
     */
    private const array TITLES = [
        'A quiet evening in the city',
        'Notes from the last train home',
        'Why the garden still blooms',
        'Letters we never mailed',
        'The lighthouse at low tide',
        'Coffee before the storm',
        'Maps drawn in chalk',
        'The song the radio forgot',
    ];

    /**
     * @var list<string>
     */
    private const array PARAGRAPHS = [
        'The morning air carried salt and woodsmoke across the harbor. Somewhere a bell rang twice, then fell silent again.',
        'She kept the ticket in her coat pocket for years, folded until the ink faded. Every now and then she unfolded it just to remember the platform number.',
        'They said the old road would reopen in spring, but spring came and went while the barriers stayed where they were.',
        'He wrote the recipe on the back of a grocery list: two cups of patience, one pinch of luck, stir until the laughter returns.',
        'Rain tapped the window in uneven rhythm, like someone learning a new song. The cat watched the drops and refused to move.',
        'The market closed early that day. Vendors packed herbs and bread while the sky turned the color of bruised plums.',
        'Nobody agreed on when the mural was finished, only that the wall looked different after the first frost.',
        'The bus was late again, which gave them time to finish the story they had been telling since winter.',
    ];

    public function title(): string
    {
        return self::TITLES[array_rand(self::TITLES)];
    }

    public function content(): string
    {
        $count = random_int(2, 4);
        $paragraphs = collect(self::PARAGRAPHS)->shuffle()->take($count)->values()->all();

        return implode("\n\n", $paragraphs);
    }
}
