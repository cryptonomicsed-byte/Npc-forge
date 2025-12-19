module mythics::npc {
    use std::string::{Self, String};
    use std::vector;
    use sui::object::{Self, UID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;
    use sui::event;

    // ===== Errors =====
    const ENotOwner: u64 = 0;
    const EInvalidPersonality: u64 = 1;
    const EInvalidWorldSense: u64 = 2;

    // ===== Structs =====
    /// Personality traits (0-100 scale)
    public struct Personality has store, copy, drop {
        friendly: u8,      // 0-100: Hostile to Friendly
        chatty: u8,        // 0-100: Quiet to Chatty
        genius: u8,        // 0-100: Naive to Genius
    }

    /// The core NPC object on-chain
    public struct NPC has key, store {
        id: UID,
        owner: address,
        name: String,
        description: String,
        avatar_blob_id: String,      // Walrus blob ID
        secrets_hash: String,         // Sealed/encrypted secrets
        personality: Personality,
        world_sense: vector<String>,  // Topics: weather, crypto, news, sports
        wallet: address,              // NPC's own object wallet
        created_at: u64,
        interaction_count: u64,
    }

    /// Global registry for all NPCs
    public struct NPCRegistry has key {
        id: UID,
        total_minted: u64,
    }

    // ===== Events =====
    public struct NPCMinted has copy, drop {
        npc_id: ID,
        owner: address,
        name: String,
    }

    public struct NPCInteracted has copy, drop {
        npc_id: ID,
        user: address,
    }

    // ===== Public Functions =====

    /// Initialize the registry (run once)
    fun init(ctx: &mut TxContext) {
        let registry = NPCRegistry {
            id: object::new(ctx),
            total_minted: 0,
        };
        transfer::share_object(registry);
    }

    /// Mint a new NPC and transfer to owner
    public entry fun mint(
        name: vector<u8>,
        description: vector<u8>,
        avatar_blob_id: vector<u8>,
        secrets_hash: vector<u8>,
        friendly: u8,
        chatty: u8,
        genius: u8,
        world_sense: vector<vector<u8>>,
        ctx: &mut TxContext,
    ) {
        assert!(friendly <= 100, EInvalidPersonality);
        assert!(chatty <= 100, EInvalidPersonality);
        assert!(genius <= 100, EInvalidPersonality);
        assert!(world_sense.length() > 0 && world_sense.length() <= 4, EInvalidWorldSense);

        let npc = NPC {
            id: object::new(ctx),
            owner: tx_context::sender(ctx),
            name: string::utf8(name),
            description: string::utf8(description),
            avatar_blob_id: string::utf8(avatar_blob_id),
            secrets_hash: string::utf8(secrets_hash),
            personality: Personality {
                friendly,
                chatty,
                genius,
            },
            world_sense: convert_world_sense(world_sense),
            wallet: tx_context::sender(ctx),
            created_at: tx_context::epoch(ctx),
            interaction_count: 0,
        };

        event::emit(NPCMinted {
            npc_id: object::id(&npc),
            owner: tx_context::sender(ctx),
            name: npc.name,
        });

        transfer::transfer(npc, tx_context::sender(ctx));
    }

    /// Transfer NPC to a new owner
    public fun transfer_npc(npc: NPC, recipient: address, _ctx: &mut TxContext) {
        transfer::transfer(npc, recipient);
    }

    /// Record an interaction
    public fun interact(
        npc: &mut NPC,
        ctx: &TxContext,
    ) {
        npc.interaction_count = npc.interaction_count + 1;

        event::emit(NPCInteracted {
            npc_id: object::id(npc),
            user: tx_context::sender(ctx),
        });
    }

    /// Update world sense (owner only)
    public fun update_world_sense(
        npc: &mut NPC,
        world_sense: vector<vector<u8>>,
        ctx: &TxContext,
    ) {
        assert!(npc.owner == tx_context::sender(ctx), ENotOwner);
        npc.world_sense = convert_world_sense(world_sense);
    }

    // ===== Getter Functions =====
    public fun owner(npc: &NPC): address {
        npc.owner
    }

    public fun name(npc: &NPC): String {
        npc.name
    }

    public fun personality(npc: &NPC): Personality {
        npc.personality
    }

    public fun interaction_count(npc: &NPC): u64 {
        npc.interaction_count
    }

    public fun friendly(personality: &Personality): u8 {
        personality.friendly
    }

    public fun chatty(personality: &Personality): u8 {
        personality.chatty
    }

    public fun genius(personality: &Personality): u8 {
        personality.genius
    }

    // ===== Helper Functions =====
    fun convert_world_sense(world_sense: vector<vector<u8>>): vector<String> {
        let mut result = vector::empty();
        let mut i = 0;
        while (i < world_sense.length()) {
            vector::push_back(&mut result, string::utf8(*vector::borrow(&world_sense, i)));
            i = i + 1;
        };
        result
    }

    #[test]
    fun test_mint_npc() {
        // Test NPC minting logic
    }
}
